# Changelog

All notable changes to NixLab Shop are listed here, newest first. Versions follow [Semantic Versioning](https://semver.org).

## 1.1.5

- Accept only picture data (PNG, JPEG, WebP, GIF or AVIF) for avatars and products.

## 1.1.4

- Fix a known vulnerability in `glob`, which `rimraf` uses, and add an architecture document.

## 1.1.3

- Fix a known vulnerability in `minimatch`, which `rimraf` and `nodemon` use.

## 1.1.2

- Fix the known vulnerabilities in `axios`, `cross-spawn`, `minimatch`, `mongodb` and `semver`.
- Update Mongoose, Stripe, Helmet, Cloudinary, the frontend packages and Vite. The shop looks and works the same as before.
- Say in the README that the project needs both Bun and pnpm.

## 1.1.1

- Move to Node.js 26 and pnpm 12.

## 1.1.0

- **Changed:** the payment needs `orderItems` and takes the prices from the database. It ignores `amount`.
- Move the frontend from Create React App to Vite.
- Upgrade the dependencies.

## 1.0.1

- Add the CI, release and security workflows.
