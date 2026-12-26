# E-commerce Website with MERN stack

An E-commerce Website developed using MERN stack where user can buy and checkout product with ease and add their review and rating for the products.

[![Stars](https://img.shields.io/github/stars/nixrajput/ecommerce-mern?label=Stars&style=flat)][repo]
[![Forks](https://img.shields.io/github/forks/nixrajput/ecommerce-mern?label=Forks&style=flat)][repo]
[![Watchers](https://img.shields.io/github/watchers/nixrajput/ecommerce-mern?label=Watchers&style=flat)][repo]
[![Contributors](https://img.shields.io/github/contributors/nixrajput/ecommerce-mern?label=Contributors&style=flat)][repo]

[![GitHub last commit](https://img.shields.io/github/last-commit/nixrajput/ecommerce-mern?label=Last+Commit&style=flat)][repo]
[![GitHub issues](https://img.shields.io/github/issues/nixrajput/ecommerce-mern?label=Issues&style=flat)][issues]
[![GitHub pull requests](https://img.shields.io/github/issues-pr/nixrajput/ecommerce-mern?label=Pull+Requests&style=flat)][pulls]
[![GitHub Licence](https://img.shields.io/github/license/nixrajput/ecommerce-mern?label=Licence&style=flat)][license]

## Table of Contents

- [E-commerce Website with MERN stack](#e-commerce-website-with-mern-stack)
  - [Table of Contents](#table-of-contents)
  - [Features](#features)
  - [Sceenshots](#sceenshots)
  - [Website](#website)
  - [Getting Started](#getting-started)
    - [Prerequisites](#prerequisites)
    - [Installation](#installation)
  - [Usage](#usage)
  - [Environment variables](#environment-variables)
  - [Customization](#customization)
  - [Deployment](#deployment)
  - [Contributing](#contributing)
  - [License](#license)
  - [Sponsor Me](#sponsor-me)
  - [Connect With Me](#connect-with-me)
  - [Activities](#activities)

## Features

- User Authentication
- Add Product to Cart
- Buy Product
- Payment Checkout
- Add Review
- Add Rating

## Sceenshots

![Screenshot 1](/screenshots/ecomm-1.png)
![Screenshot 1](/screenshots/ecomm-2.png)
![Screenshot 1](/screenshots/ecomm-3.png)
![Screenshot 1](/screenshots/ecomm-4.png)

## Website

The website is hosted at [nixlab-shop.vercel.app](https://nixlab-shop.vercel.app).

## Getting Started

Follow these instructions to get the project up and running on your local machine.

### Prerequisites

You need to have the following software installed on your computer:

- [Node.js](https://nodejs.org/) 26. The backend uses Mongoose 9 and the frontend builds with Vite 8.
- [Bun](https://bun.sh). The start, dev and build scripts run with it.
- [pnpm](https://pnpm.io/) 10.5 or newer. Every install also runs `pnpm install` in the `frontend` folder, even if you use Bun, [npm](https://www.npmjs.com/) or [Yarn](https://yarnpkg.com/) for the root folder.

### Installation

1. Star the repository.

2. Clone this repository to your local machine using the following command:

    ```bash
    git clone https://github.com/nixrajput/ecommerce-mern.git
    ```

3. Navigate to the project directory:

   ```bash
   cd ecommerce-mern
   ```

4. Install the project dependencies:

    If you're using bun:

    ```bash
    bun install
    ```

    If you're using npm:

    ```bash
    npm install
    ```

    If you're using pnpm:

    ```bash
    pnpm install
    ```

    If you're using Yarn:

    ```bash
    yarn install
    ```

## Usage

To start the development server and view the website locally, run the following command:

```bash
bun run dev
#or
npm run dev
#or
pnpm run dev
# or
yarn dev
```

This starts the API server on `http://localhost:4000`. To work on the frontend, run `pnpm start` in the `frontend` folder. The Vite dev server opens the website at `http://localhost:3000` and forwards `/api` requests to the API server. `pnpm run build` in the root folder builds the frontend into `frontend/build`, which the API server serves.

Run the backend tests with `pnpm test`. The first run downloads a MongoDB server binary into `node_modules/.cache` for the database tests.

## Environment variables

In development, the backend reads these from `backend/config/config.env`. In production, set them in the host's environment.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DB_URI`, `DB_NAME` | Yes | MongoDB connection string and database name. |
| `JWT_SECRET` | Yes | Secret that signs login tokens. Use a long random value. |
| `JWT_EXPIRES_IN` | No | Token lifetime, for example `1d` (the default) or `7d`. |
| `STRIPE_SECRET_KEY` | Yes | Stripe secret key. The backend creates and verifies payments with it. |
| `STRIPE_API_KEY` | No | Stripe publishable key that `GET /api/v1/stripe/key` returns. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Yes | Image uploads for products and avatars. |
| `SENDGRID_API_KEY`, `SMTP_FROM` | Yes | Welcome and password reset emails. |
| `FRONTEND_URL` | Yes in production | Base URL for password reset links, for example `https://shop.example.com`. Defaults to `http://localhost:3000`. |
| `CORS_ORIGIN` | No | Comma-separated list of other origins that may call the API. Unset means same-origin only. |
| `TRUST_PROXY` | No | Number of proxies in front of the server (default `1`), so rate limits see the client IP. Set `0` when no proxy is in front. |
| `PORT` | No | API port. Defaults to `4000`. |

## Customization

You can customize various aspects of the website to make it your own.

## Deployment

To deploy the website to a hosting service of your choice, follow the deployment instructions for MERN applications. Some popular hosting options include Vercel, Netlify, and GitHub Pages.

Remember to configure environment variables for sensitive information like email credentials if needed.

## Contributing

If you would like to contribute to this project, feel free to fork the repository, make your changes, and submit a pull request. Please follow the guidelines in the [CONTRIBUTING.md](CONTRIBUTING.md) file.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Sponsor Me

- By sponsoring my efforts, you're not merely contributing to the development of my projects; you're investing in its growth and sustainability.
- Your support empowers me to dedicate more time and resources to improving the project's features, addressing issues, and ensuring its continued relevance in the rapidly evolving landscape of technology.
- Your sponsorship directly fuels innovation, fosters a vibrant community, and helps maintain the project's high standards of quality. Together, we can shape the future of the projects and make a lasting impact in the open-source community.
- Thank you for considering sponsoring my work!

[![Sponsor](https://img.shields.io/static/v1?label=Sponsor&message=%E2%9D%A4&logo=GitHub&color=%23fe8e86)](https://github.com/sponsors/nixrajput)

## Connect With Me

[![GitHub: nixrajput](https://img.shields.io/badge/nixrajput-EFF7F6?logo=GitHub&logoColor=333&link=https://www.github.com/nixrajput)][github]
[![Linkedin: nixrajput](https://img.shields.io/badge/nixrajput-EFF7F6?logo=LinkedIn&logoColor=blue&link=https://www.linkedin.com/in/nixrajput)][linkedin]
[![Instagram: nixrajput](https://img.shields.io/badge/nixrajput-EFF7F6?logo=Instagram&link=https://www.instagram.com/nixrajput)][instagram]
[![Twitter: nixrajput07](https://img.shields.io/badge/nixrajput-EFF7F6?logo=X&logoColor=333&link=https://x.com/nixrajput)][twitter]
[![Telegram: nixrajput](https://img.shields.io/badge/nixrajput-EFF7F6?logo=Telegram&link=https://telegram.me/nixrajput)][telegram]
[![Gmail: nkr.nikhi.nkr@gmail.com](https://img.shields.io/badge/nkr.nikhil.nkr@gmail.com-EFF7F6?logo=Gmail&link=mailto:nkr.nikhil.nkr@gmail.com)][gmail]

[github]: https://github.com/nixrajput
[twitter]: https://twitter.com/nixrajput07
[instagram]: https://instagram.com/nixrajput
[linkedin]: https://linkedin.com/in/nixrajput
[telegram]: https://telegram.me/nixrajput
[gmail]: mailto:nkr.nikhil.nkr@gmail.com

[repo]: https://github.com/nixrajput/ecommerce-mern
[issues]: https://github.com/nixrajput/ecommerce-mern/issues
[pulls]: https://github.com/nixrajput/ecommerce-mern/pulls
[license]: https://github.com/nixrajput/ecommerce-mern/blob/master/LICENSE

## Activities

![Alt](https://repobeats.axiom.co/api/embed/04e548c478a20ba97a199265dc0e5659137489a3.svg "Repobeats analytics image")
