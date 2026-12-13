# Full-Stack E-commerce App

A full-stack online store with a Vue 3 storefront, an Express 5 REST API and a
MySQL database managed with Prisma. Customers can browse the catalog, manage a
cart and wishlist, check out with cash on delivery or Razorpay, and track their
orders; administrators manage products, categories, orders, coupons and users.

**Live demo:** https://fullstack-ecommerce-app-three.vercel.app/

---

## Features

### Storefront
- Product catalog with search, filters, sorting and pagination
- Product detail pages with variants (size, color, SKU), image galleries and customer reviews
- Cart, wishlist and checkout with saved addresses and coupon codes
- Payment by **cash on delivery** or **Razorpay** (online payment is enabled only when Razorpay keys are configured)
- Order history, order details, printable receipts and order tracking
- In-app notifications for order and payment events
- Informational pages: About, Contact, Shipping Policy, Cancellation & Refund, Privacy Policy, Terms & Conditions

### Accounts and security
- Registration, login, logout and "log out of all devices"
- Short-lived access tokens with refresh tokens in a cookie
- Email verification and password reset by email
- Profile and password management, active-session list with per-session sign-out, account deletion
- Rate limiting, Helmet security headers, request validation and role-based access (`CUSTOMER`, `ADMIN`)

### Admin dashboard
- Products: create, edit, delete, manage variants and images, bulk stock updates
- Categories: create and edit, including nested categories
- Orders: view, update fulfilment status and review refunds
- Coupons: percentage or fixed discounts, activate and deactivate
- Users: block, unblock and change roles

### Payments and orders
- Online orders reserve stock for 30 minutes while payment is pending; a background worker expires unpaid reservations
- Signature-verified Razorpay webhook handling, including late payments and refunds
- Transactional emails through Resend or SMTP, or logged to the console in development

---

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | Vue 3, Vue Router, Pinia, Vite, Tailwind CSS 4, Headless UI, Heroicons, Lucide, Axios |
| Backend | Node.js, Express 5, Prisma ORM 7 (MariaDB adapter), JSON Web Tokens, bcryptjs, express-validator, Helmet, express-rate-limit |
| Database | MySQL 8.4 (TiDB Cloud Starter in production) |
| Payments and email | Razorpay, Resend, Nodemailer (SMTP) |
| Tooling | pnpm 11.28.2, Node.js test runner, ESLint, Prettier, GitHub Actions |
| Hosting | Vercel (frontend + API proxy), Render (API), TiDB Cloud Starter (database) |

---

## Architecture

```
Browser ──► Vercel ──┬── static Vue SPA (frontend/dist)
                     └── /api/* ──► Vercel Function (frontend/api/backend.js)
                                        │
                                        ▼
                              Render: Express API (backend/)
                                        │  Prisma
                                        ▼
                              MySQL / TiDB Cloud Starter
```

In production the browser talks only to the Vercel domain. `frontend/vercel.json`
rewrites `/api/*` to a Vercel Function that forwards requests to the API on
Render, so the refresh-token cookie stays first-party.

### Folder structure

```
.
├── .github/workflows/ci.yml   # CI: lint, tests, build, Prisma validation
├── DEPLOYMENT.md              # Full production deployment runbook
├── render.yaml                # Render Blueprint for the API
├── backend/
│   ├── config/                # Environment validation, database client
│   ├── controllers/           # Request handlers
│   ├── middleware/            # Auth, validation, rate limits, errors
│   ├── routes/                # API route definitions (mounted under /api)
│   ├── services/              # Business logic (orders, payments, email, …)
│   ├── utils/
│   ├── prisma/                # schema.prisma, migrations, seed.js
│   ├── scripts/               # Maintenance and import scripts
│   ├── tests/                 # node:test suites
│   └── server.js              # Entry point
└── frontend/
    ├── api/backend.js         # Vercel Function: API proxy
    ├── src/
    │   ├── components/        # UI components (layout, products, admin, …)
    │   ├── composables/
    │   ├── pages/             # Route views (storefront, account, admin)
    │   ├── router/            # Vue Router configuration
    │   ├── services/          # API clients
    │   ├── stores/            # Pinia stores
    │   └── utils/
    ├── tests/                 # node:test suites
    └── vite.config.js
```

### API route groups

All routes are served under `/api`: `health`, `auth`, `account`, `products`
(including `products/:id/reviews`), `categories`, `cart`, `addresses`,
`checkout`, `coupons`, `orders`, `notifications`, `wishlist`, `admin` and
`webhooks`.

---

## Database overview

The schema lives in [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma)
and is versioned with Prisma migrations in `backend/prisma/migrations`.

| Area | Models |
|---|---|
| Users and auth | `User`, `RefreshToken`, `UserToken`, `Address`, `Notification` |
| Catalog | `Category`, `Product`, `ProductVariant`, `ProductImage`, `Review` |
| Shopping | `Cart`, `CartItem`, `WishlistItem`, `Coupon` |
| Orders and payments | `Order`, `OrderItem`, `UnappliedPayment`, `RazorpayRefund`, `RazorpayWebhookEvent` |

Key enums: `Role` (`CUSTOMER`, `ADMIN`), `PaymentMethod` (`COD`, `RAZORPAY`),
`PaymentStatus`, `OrderStatus` (`PENDING` → `CONFIRMED` → `PROCESSING` →
`SHIPPED` → `DELIVERED`, or `CANCELLED` / `REFUNDED`) and `DiscountType`
(`PERCENTAGE`, `FIXED`).

---

## Local setup

### Prerequisites
- Node.js 22 (CI and production use 22.17.0)
- pnpm 11.28.2 (pinned with `packageManager` in both `frontend/` and `backend/`)
- A local MySQL 8.4 server with an empty database

### 1. Clone and install

```sh
git clone https://github.com/246Vansh/fullstack-ecommerce-app.git
cd fullstack-ecommerce-app

cd backend  && pnpm install --frozen-lockfile && cd ..
cd frontend && pnpm install --frozen-lockfile && cd ..
```

### 2. Configure environment variables

```sh
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit `backend/.env` and set at least `DATABASE_URL`, `JWT_ACCESS_SECRET` and
`JWT_REFRESH_SECRET`. See [Environment variables](#environment-variables).

### 3. Prepare the database

```sh
cd backend
pnpm prisma:generate   # generate the Prisma Client
pnpm db:migrate        # apply the committed migrations (prisma migrate deploy)
pnpm db:seed           # optional: development sample data (development/test only)
```

The seed script creates sample categories, products and users, including an
admin account; see `backend/prisma/seed.js`. It refuses to run unless
`NODE_ENV` is `development` or `test`.

### 4. Start the app

```sh
# Terminal 1: API on http://localhost:5000
cd backend && pnpm dev

# Terminal 2: storefront on http://localhost:5173
cd frontend && pnpm dev
```

---

## Environment variables

Every variable is documented, with safe placeholder values, in the example files:

- [`backend/.env.example`](backend/.env.example): server, database (`DATABASE_URL`, `DATABASE_SSL`, `DATABASE_TIDB`), JWT and session lifetimes, cookies, proxy trust, email (`MAIL_PROVIDER`, Resend/SMTP), Razorpay and background workers
- [`frontend/.env.example`](frontend/.env.example): `VITE_API_URL`, the API base URL compiled into the frontend build

Razorpay is optional: leave `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` empty
to offer cash on delivery only. Never commit `.env` files; they are git-ignored.
Production values are listed in [DEPLOYMENT.md](DEPLOYMENT.md) (sections 2, 3
and 12.5).

---

## Development commands

**Backend** (`backend/`)

| Command | Description |
|---|---|
| `pnpm dev` | Start the API with nodemon |
| `pnpm start` | Start the API with Node |
| `pnpm prisma:generate` | Generate the Prisma Client |
| `pnpm db:migrate` | Apply migrations (`prisma migrate deploy`) |
| `pnpm db:seed` | Seed development data |
| `pnpm db:test:status` | Check the test database's migration status |
| `pnpm catalog:import-dummyjson` | Dry run of the DummyJSON catalog import into the local development database; add `--write` to import |
| `pnpm test` | Run the test suite |
| `pnpm lint` | Run ESLint |
| `pnpm format` / `pnpm format:check` | Format with Prettier / check formatting |

**Frontend** (`frontend/`)

| Command | Description |
|---|---|
| `pnpm dev` | Start the Vite dev server |
| `pnpm build` | Production build into `dist/` |
| `pnpm preview` | Preview the production build |
| `pnpm test` | Run the test suite |
| `pnpm lint` | Run ESLint |
| `pnpm format` / `pnpm format:check` | Format with Prettier / check formatting |

---

## Testing, linting and CI

Both apps use the built-in Node.js test runner (`node --test`).

```sh
cd frontend && pnpm test
```

Backend database tests run only against a **dedicated test database** named by
`TEST_DATABASE_URL`, never the development database. Apply migrations to it
first:

```sh
cd backend
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/ecommerce_test" pnpm db:migrate
TEST_DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/ecommerce_test" pnpm test
```

The tests use a fake Razorpay client and never contact external services.

**Linting:** ESLint (flat config) is set up in both apps with correctness-focused
rules (`eslint:recommended`, plus `eslint-plugin-vue` essentials in the frontend).
Run `pnpm lint` in either directory.

**CI:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on pushes and
pull requests to `main`, using Node.js 22.17.0 and pnpm 11.28.2:

- **Frontend:** install → lint → tests → production build
- **Backend:** install → lint → Prisma schema validation → Prisma generate →
  migrations on a throwaway MySQL 8.4 service container → tests

CI uses only placeholder values; no secrets or external services are required.

---

## Deployment

The production setup is **Vercel** (frontend and API proxy) + **Render** (API) +
**TiDB Cloud Starter** (database). The full procedure, including environment
variables, migrations, health checks, the Razorpay webhook and go-live checks,
is in **[DEPLOYMENT.md](DEPLOYMENT.md)**.

In summary:

1. **Database:** back up before deploying new migrations, then run
   `pnpm db:migrate` once per release from a trusted machine. Migrations are not
   run during the build or at startup.
2. **API (Render):** deployed from the [`render.yaml`](render.yaml) Blueprint
   (`rootDir: backend`, Node 22.17.0). It builds with
   `npm install -g pnpm@11.28.2 && pnpm install --frozen-lockfile && pnpm run prisma:generate`,
   starts with `node server.js` and checks `/api/health`. Auto-deploy is off,
   so deploy manually after migrations.
3. **Frontend (Vercel):** root directory `frontend`, Vite preset, installs with
   pnpm 11.28.2 and builds with `pnpm run build` (output `dist`). `VITE_API_URL`
   is `/api`, so requests go through the Vercel API proxy.

Keep `RESERVATION_EXPIRY_WORKER=false` until the post-deploy checks in
DEPLOYMENT.md are complete.
