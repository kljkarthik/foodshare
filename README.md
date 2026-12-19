# FoodShare

FoodShare is a web application for connecting surplus-food donors with receivers and coordinating food redistribution.

[View deployed demo](https://foodsharee.vercel.app/) · [Report a non-security bug](https://github.com/kljkarthik/foodshare/issues)

## Features

- Donor and receiver account registration, login and authenticated sessions.
- Food listings with quantity, pickup details, expiry, dietary tags and category.
- Browse/search/filter listings; reserve, release and confirm pickup using reservation codes.
- Personal reservations, ratings, messaging, maps and administrative views.

This is a developing application. The public demo is not proof of production readiness, external adoption or verified food-safety compliance.

## Architecture

| Component | Location | Technology |
| --- | --- | --- |
| Browser SPA | `frontend/public/` | HTML, CSS, JavaScript |
| HTTP application | `backend/createApp.js` | Express, CORS |
| API | `backend/routes.js` | REST, JWT, bcryptjs |
| Models and connection | `backend/database.js` | MongoDB, Mongoose |
| Local entry point | `backend/server.js` | Node.js |
| Vercel entry points | `index.js`, `api/index.js` | Serverless Express |
| Static build | `public/` | Copied from frontend by root build script |

## Run locally

Use Node.js 24 LTS, npm and a **disposable development MongoDB database**. Never point a development copy at production data. Demo seeding is disabled by default. Never expose a development server publicly.

```sh
git clone https://github.com/kljkarthik/foodshare.git
cd foodshare
npm install --prefix backend --workspaces=false
```

Copy `backend/.env.example` to `backend/.env` and edit the MongoDB URI and JWT secret. The application loads this file itself. For example, with a local MongoDB server:

```dotenv
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/foodshare_dev
JWT_SECRET=replace_with_a_random_secret
```

Generate a signing secret of at least 32 bytes with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Never commit it.

```sh
npm start --prefix backend --workspaces=false
```

Open http://localhost:3000. For hot reload, use `npm run dev --prefix backend --workspaces=false`. For Vercel's static build, use `npm run build` from the root; configure environment variables separately on the hosting platform. Review [security guidance](SECURITY.md) before publishing any deployment.

## Administrator provisioning and upgrading

Public registration supports only donor and receiver roles. Create the first administrator with the explicit maintainer-only CLI documented in [SETUP.md](SETUP.md). The app no longer creates automatic administrator accounts.

**Before deploying this authentication update:** review existing privileged accounts and demo accounts, revoke unauthorized accounts, reset compromised credentials and rotate JWT_SECRET. Existing sessions must sign in again. No production migration is performed automatically.

## API overview

All routes are under `/api`. Protected routes require an Authorization bearer token.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | /auth/register, /auth/login | Account setup and login |
| GET | /auth/me | Current profile |
| GET | /listings, /listings/:id | Browse and view |
| POST | /listings | Create listing |
| PUT, DELETE | /listings/:id | Edit or remove |
| POST | /listings/:id/reserve | Reserve |
| POST | /listings/:id/release | Release reservation |
| POST | /listings/:id/claim | Confirm pickup |
| GET | /reservations/my | Current user's reservations |

See `backend/routes.js` for current request fields and additional routes.

## Tests

From the repository root:

```sh
node --test tests/static.test.cjs
```

For the API integration suite, install backend dependencies as above and start a **local** MongoDB service on 127.0.0.1:27017, then run:

```sh
node --test tests/api.integration.test.cjs
```

The suite uses a randomly named test database on loopback, a temporary signing secret, synthetic records and an ephemeral HTTP port. It drops only its own test database at teardown. Never use the older `backend/verify_api.js` against real data. CI checks syntax, the static build and API behavior using an isolated MongoDB service.

## Contributing and security

Read [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## Licensing

FoodShare's original source code is licensed under the [ISC License](LICENSE), copyright (c) 2026 Karpuram Lakshmi Jithendra Karthik. Third-party materials remain subject to their respective terms. See [LICENSING.md](LICENSING.md) for scope and redistribution guidance.
