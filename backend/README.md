# Boru Ramen, API

Backend for Boru Ramen, a ramen shop in Gemmayzeh, Beirut. Handles the menu,
user accounts, orders, and table reservations for the [Boru Ramen frontend](../frontend).

## Tech stack

- [NestJS](https://nestjs.com) (TypeScript)
- [TypeORM](https://typeorm.io) with MySQL (hosted on [Railway](https://railway.app))
- JWT authentication ([@nestjs/jwt](https://docs.nestjs.com/security/authentication)) with bcrypt password hashing
- Role-based access control (customer, staff, admin)
- [Swagger](https://docs.nestjs.com/openapi/introduction) for interactive API docs

## Features

- **Menu**: categories and menu items (dishes), with dietary tags, spice
  level, prep time, and promotional badges
- **Auth**: registration, login, JWT-protected routes, roles guard
- **Orders**: server-side price calculation and price snapshotting, so a
  later menu price change never rewrites the price on a past order
- **Reservations**: date/time/party-size validation, with separate
  permissions for a customer managing their own booking versus staff/admin
  managing the restaurant's full schedule

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in this directory (`backend/.env`, already excluded from
Git) with the following variables:

```bash
# MySQL connection (a Railway MySQL instance, or any MySQL 8+ database)
DB_HOST=
DB_PORT=
DB_USERNAME=
DB_PASSWORD=
DB_DATABASE=

# JWT
JWT_SECRET=
JWT_EXPIRES_IN_SECONDS=

# Optional, both have sensible defaults if omitted
PORT=3000
FRONTEND_URL=http://localhost:3001
```

`FRONTEND_URL` is only used to configure CORS, so the Next.js dev server (or
your deployed frontend) is allowed to call this API from the browser.

### 3. Run the app

```bash
# watch mode (recommended for local development)
npm run start:dev

# plain run, no file watching
npm run start

# production (run "npm run build" first)
npm run start:prod
```

The API listens on `http://localhost:3000` by default (or whatever `PORT`
is set to).

## API docs

Once the app is running, interactive Swagger docs are available at:

```
http://localhost:3000/api
```

Register or log in via the `auth` endpoints to get an `accessToken`, then
use the "Authorize" button in Swagger to try protected routes.

## Tests

```bash
npm run test       # unit tests
npm run test:e2e   # end-to-end tests
npm run test:cov   # coverage report
```

## Project structure

```
src/
  auth/          # login, registration, JWT strategy, guards, decorators
  users/         # profile and saved addresses
  menu/          # categories and menu items
  orders/        # placing and managing orders
  reservations/  # booking and managing table reservations
  common/        # shared utilities and filters
```
