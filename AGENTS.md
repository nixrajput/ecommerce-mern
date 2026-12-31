# AI agent guidelines

## Project

**ecommerce-mern** is an online shop with its API and its web client in one repo: accounts, cart, checkout with Stripe, reviews and an admin area. `ecommerce-api-nodejs` and `ecommerce-web-reactjs` hold a similar API and client as two repos. Beginners learn from this code, so keep it simple to read.

[docs/architecture.md](docs/architecture.md) shows the parts, the data flow and how an order runs through the code.

| Path | What it does |
| --- | --- |
| `backend/server.js` | Loads `backend/config/config.env`, connects to MongoDB and starts the server |
| `backend/app.js` | Builds the Express app: Helmet with its content security policy, CORS, body limits, rate limit and the built frontend |
| `backend/modules/<name>/` | `user`, `product`, `order` and `payment`, each with its routes, controllers and models |
| `backend/middlewares/` | Login check, admin check and error handling |
| `backend/test/` | Tests. `db.test.js` starts a temporary MongoDB server |
| `frontend/` | The React 19 client, built with Vite. It has its own `package.json` and lockfile |

## Commands

Use Node.js 26 (`.nvmrc`), the pnpm version in `packageManager`, and Bun, because the start, dev and build scripts run with it.

```bash
pnpm install --frozen-lockfile        # also installs frontend/
pnpm dev                              # API on http://localhost:4000
cd frontend && pnpm start             # website on http://localhost:3000
pnpm build                            # writes frontend/build
pnpm test
```

Run build and test in the root folder before you call a change done. CI runs the same two. The tests need no settings, and they never call Stripe. The first run downloads a MongoDB server. The frontend has no tests.

- An install in a normal clone adds a Git hook that runs the `build` script before each commit (`pre-commit` in `package.json`).
- WARNING: `pnpm dev` uses the database, Stripe account and mail account in `backend/config/config.env`. Do not test with real ones.

## Rules that protect money and accounts

The tests cover most of these rules. Never weaken a test to make a change pass.

1. **Prices come from the database.** `priceCart` in the order controller ignores every price in the request. The payment and the order both use it.
2. **Stripe decides if an order is paid.** `createNewOrder` reads the PaymentIntent from Stripe and compares its status, amount, currency and user. Never trust `paymentInfo.status` from the request.
3. **One payment pays for one order.** The unique index on `paymentInfo.id` stops two requests at the same time. Keep it.
4. **`sanitizeFilter` is on for every query**, so a request cannot send MongoDB operators. If your own code needs an operator, wrap it in `mongoose.trusted()`, and never put request data in it unchecked.
5. **Each private route starts with `isAuthenticatedUser`**, and each admin route also has `authorizeRoles("admin")`. The user id comes from the token, never from the request.
6. **A password change and a password reset end every older token.** A logout does not do this here.
7. **Users never set their own role.** Only the admin route changes `role`.
8. **Another user's order is a 404**, so nobody can find out which order ids exist.
9. **Responses never contain a password hash or a reset token.** `toJSON` in `userModel.js` removes them.
10. **The reset link uses `FRONTEND_URL`**, never the `Host` header, because a visitor can forge that header.
11. **Card data goes only into the Stripe elements.** Never read it, store it or send it to the API.
12. **Never put a secret in the frontend.** Everything there ends up in the public JavaScript.
13. **Avatars and product images are picture data.** `pictureData.js` checks each one before an upload and before the old picture is deleted.

## Things that are easy to break

- **The totals exist twice:** `priceOrder` in `backend/modules/order/controllers/index.js`, and `frontend/src/components/modules/checkout/order-summary/index.jsx`. If you change one, change both, or the API refuses paid orders. Known bug: the cart page (`frontend/src/components/modules/cart/my-cart/index.jsx`) has its own calculation with a discount, so it can show a different total than the checkout.
- **The content security policy in `backend/app.js`** allows scripts only from this site and Stripe. A new outside script or API needs an entry there.
- **There are two lockfiles.** Update the packages of `frontend/` in that folder.
- **Update `@stripe/stripe-js` and `@stripe/react-stripe-js` together**, and test the payment page.
- **A bug here is often in the two sibling repos too.** Check them.

## Dependencies and CI

- Pin every dependency to an exact version and commit `pnpm-lock.yaml`.
- The `overrides` in `pnpm-workspace.yaml` replace versions with known vulnerabilities. `minimatch` needs one because `nodemon` allows only version 10, which has no fix. Remove an override when its parent package allows a fixed version.
- `build` and `version bumped` are required checks. Never rename those jobs.
- Pin each action to a full commit SHA, with the version in a comment.
- Give each workflow `permissions` and a `concurrency` group. Give each job `timeout-minutes`. A new run must never cancel a release.
- Set `persist-credentials: false` on each checkout. Never use `pull_request_target`.

## Conventions

- Write Conventional Commits. `.gitmessage` has the format.
- `master` changes only through a squash-merged PR. The PR title becomes the commit message. Never run the `push` script in `package.json`: it commits everything and pushes to `master`.
- Raise `version` in the root `package.json` in every PR that changes more than `.github/` or `.nvmrc`, and add an entry to `CHANGELOG.md`. After the merge, `release.yml` creates the tag and the GitHub release.
- Write one line per paragraph and per list item in Markdown. Never use an em dash.
- Write comments that explain why, not what.
