# Architecture

This document shows the parts of the shop and how data moves between them. The [README](../README.md) explains setup and environment variables. [AGENTS.md](../AGENTS.md) lists the rules to keep when you change the code.

## The parts

```mermaid
flowchart LR
    B["Browser: React app<br/>frontend/src"]
    A["API: Express<br/>backend"]
    D[("MongoDB")]
    S["Stripe"]
    C["Cloudinary"]
    M["SendGrid"]

    B -- "JSON and forms under /api/v1" --> A
    B -- "card data" --> S
    A -- "Mongoose" --> D
    A -- "payments" --> S
    A -- "images" --> C
    A -- "mail" --> M
    B -- "shows images" --> C
```

In production, the API also serves the built website from `frontend/build`. In development, the Vite server serves the website and forwards `/api` to the API (`frontend/vite.config.mjs`).

## Backend

`backend/server.js` starts the app. Outside production it loads `backend/config/config.env`. It sets up Cloudinary, connects to MongoDB, adds the routes of each module and adds the error handler.

`backend/app.js` builds the Express app: security headers, CORS, body parsers, rate limit, the `/health` route and the built website. The page for unknown paths comes after the API routes, so it does not shadow `GET /api/*`.

Each folder in `backend/modules/` has its routes and controllers:

| Module | What it handles |
| --- | --- |
| `user` | Accounts, sign-in, passwords, profiles and user administration |
| `product` | Product list, product pages, reviews and product administration |
| `order` | Order totals, new orders, order history and order administration |
| `payment` | The Stripe PaymentIntent |

Controllers are wrapped in `middlewares/catchAsyncError.js`. Errors end in `middlewares/error.js`, which builds the JSON answer. `utils/apiFeatures.js` does the search, the filters and the pages of the product list.

## Frontend

`frontend/src/index.jsx` provides the Redux store from `redux/store.js` and the alerts. `frontend/src/App.jsx` loads the signed-in user and maps each top path to a module in `components/modules/`. `ProtectedRoute` in `components/route/index.jsx` wraps the pages that need a login.

State is in Redux with `redux-thunk`. The files in `redux/actions/` call the API with Axios, and the files in `redux/reducers/` hold the results.

## Database

`backend/helpers/connectDB.js` connects through Mongoose and turns `sanitizeFilter` on. There are three models.

| Model | File | Notes |
| --- | --- | --- |
| `User` | `modules/user/models/userModel.js` | Email is unique. The role is `user` or `admin` |
| `Product` | `modules/product/models/productModel.js` | Reviews and image links are stored inside the product |
| `Order` | `modules/order/models/orderModel.js` | Stores the shipping data and a copy of each item's name, price and image. `paymentInfo.id` is unique |

## Sign-in

1. Register and login are in `modules/user/controllers/index.js`. The model hashes the password with bcrypt before it saves it.
2. The API answers with a JSON Web Token (`generateToken` in the user model).
3. The browser sends the token in the `Authorization` header (`redux/actions/`).
4. `isAuthenticatedUser` in `middlewares/auth.js` checks the token and loads the user. `authorizeRoles("admin")` protects the admin routes.

A password change or reset ends older tokens. For a forgotten password, the API mails a link that works for 15 minutes. The database stores only a hash of the token in that link. The link starts with `FRONTEND_URL`, so it cannot point to another site.

## Images

Product images and profile pictures go to Cloudinary. The browser reads each file as a data URL and sends it in a form. The product and user controllers accept only PNG, JPEG, WebP, GIF and AVIF, upload the picture and store the Cloudinary `public_id` and URL. They delete the old image when it is replaced, and they delete the images of a deleted product or user.

## Mail

`backend/utils/sendEmail.js` sends mail through SendGrid. The user controller uses it for the welcome mail and the password reset link.

## Payments

Stripe takes the payment in Indian rupees. `backend/utils/stripe.js` creates the Stripe client on first use, after `server.js` has loaded the settings. `modules/payment/controllers/index.js` creates the PaymentIntent. Card data goes from the Stripe elements on the payment page to Stripe. The website takes the publishable key from `components/modules/checkout/index.jsx`.

## How an order runs through the code

The frontend paths below are in `frontend/src/`.

1. The product page calls `addItemsToCart` (`redux/actions/cartAction.js`). The cart is in the Redux store.
2. "Place Order" on the cart page leads through the login page to `components/modules/checkout/shipping`, which saves the address.
3. `checkout/order-summary` shows the items, the tax and the total.
4. `checkout/payment` sends the items to `POST /api/v1/payment/create`. `priceCart` in the order controller takes the prices from the database, not from the request. The API creates a PaymentIntent for that total and returns its client secret.
5. The browser confirms the card payment with Stripe.
6. The browser sends the address, the items and the payment id to `POST /api/v1/order/new`.
7. `createNewOrder` prices the items again. It reads the PaymentIntent from Stripe and compares status, amount, currency and user. Then it saves the order. The unique index on `paymentInfo.id` stops two requests that arrive at the same time from using one payment twice.
8. The customer sees the order under `/orders`. An admin changes its status with `updateOrder`, which also updates the product stock and the delivery time.

`priceOrder` in `backend/modules/order/controllers/index.js` sets the total that the customer pays. `checkout/order-summary` repeats that calculation for the page. Change both together.

## Tests

`backend/test/` holds the backend tests. `db.test.js` starts a temporary MongoDB server. CI runs the build and the tests (`.github/workflows/ci.yml`).
