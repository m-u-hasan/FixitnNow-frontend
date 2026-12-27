# FixItNow Frontend

Web client for FixItNow, a home-service booking platform. Customers can find local technicians, book a service and pay online; technicians manage their services, schedule and jobs; administrators monitor users, bookings and categories.

The frontend is built with Next.js App Router and talks to the FixItNow Express/Prisma API over REST.

## Features

### Public

- Landing page with categories, latest services and top-rated technicians.
- Browse services and technicians with search, category, location, price, rating and sort filters. Filters are kept in the URL so results can be shared and restored on refresh.
- Technician profile with bio, skills, services, weekly availability, reviews and a booking panel.
- Login and registration for customers and technicians.
- Dedicated payment success and cancellation pages for the Stripe Checkout return flow.

### Customer dashboard

- Overview with booking and spending summaries.
- Create bookings from a technician profile, view booking details and cancel eligible requests.
- Pay for accepted bookings through Stripe Checkout.
- Payment history and profile name update.
- Leave a rating and review for completed bookings.

### Technician dashboard

- Overview with job and earnings summaries.
- Accept or decline requests, start paid jobs and mark them completed.
- Create, edit, pause, resume and delete services. Services with existing bookings cannot be deleted.
- Weekly availability editor with validation against overlapping or reversed time blocks.
- Edit bio, experience, location and skills.

### Admin dashboard

- Platform overview with users, bookings, services and revenue totals.
- User management with search, role filter and block/unblock actions.
- Booking monitoring with search and status filters.
- Category list and creation form.

## Tech Stack

| Area           | Choice                                              |
| -------------- | --------------------------------------------------- |
| Framework      | Next.js 16.5 (App Router, Cache Components, Turbopack) |
| UI runtime     | React 19, React Compiler                            |
| Language       | TypeScript 5                                        |
| Styling        | Tailwind CSS 4                                      |
| Server state   | TanStack Query 5                                    |
| Client state   | Zustand 5                                           |
| Forms          | React Hook Form + Zod                               |
| UI primitives  | Radix Dialog, custom Tailwind components            |
| Notifications  | Sonner                                              |
| Icons          | Lucide React                                        |

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- A running FixItNow backend API with a seeded database

### Run locally

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/m-u-hasan/FixitnNow-frontend.git
   cd FixitnNow-frontend
   npm install
   ```

2. Create the local environment file from the example:

   ```powershell
   Copy-Item .env.example .env.local
   ```

   ```bash
   # macOS / Linux
   cp .env.example .env.local
   ```

3. Set `NEXT_PUBLIC_API_URL` in `.env.local`.

   The example file points to the deployed API. For local development, use the local backend:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   ```

   Make sure the backend is running and its database has been seeded.

4. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm run start
```

The landing page and technician pages fetch public data during server rendering, so the API configured in `NEXT_PUBLIC_API_URL` must be reachable while building and while running the production server. On Vercel, set `NEXT_PUBLIC_API_URL` in the project environment variables before deploying.

## Available Scripts

| Command             | Description                                  |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Start the Next.js development server         |
| `npm run build`     | Create an optimized production build         |
| `npm run start`     | Serve the production build                   |
| `npm run lint`      | Run ESLint                                   |
| `npm run typecheck` | Run the TypeScript compiler without emitting |

## Environment Variables

| Variable               | Required | Description                                                      |
| ---------------------- | -------- | ---------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`  | No       | Base URL of the FixItNow backend API. Defaults to `http://localhost:5000`. |

Only variables with the `NEXT_PUBLIC_` prefix are exposed to the browser. Never put backend secrets in this project.

## Test Accounts

These accounts come from the backend seed data and are useful for checking each dashboard:

| Role       | Email              | Password |
| ---------- | ------------------ | -------- |
| Admin      | `admin@test.com`    | `123456` |
| Customer   | `customer@test.com` | `123456` |
| Technician | `tech@test.com`     | `123456` |

If your database was seeded differently, use the credentials from your backend setup instead.

## Routes

| Route                                        | Access     | Description                                  |
| -------------------------------------------- | ---------- | -------------------------------------------- |
| `/`                                          | Public     | Landing page                                 |
| `/services`                                  | Public     | Browse services and technicians              |
| `/technicians/[id]`                          | Public     | Technician profile and booking panel         |
| `/auth/login`, `/auth/register`              | Guests     | Sign in and registration                     |
| `/payment/success`, `/payment/cancel`        | Customer   | Stripe Checkout return screens               |
| `/dashboard`                                 | Signed in  | Redirects to the user's role dashboard       |
| `/dashboard/customer`                        | Customer   | Customer overview                            |
| `/dashboard/customer/bookings`               | Customer   | Booking list, cancellation and reviews       |
| `/dashboard/customer/bookings/[id]/pay`      | Customer   | Start payment for an accepted booking        |
| `/dashboard/customer/payments`               | Customer   | Payment history                              |
| `/dashboard/customer/profile`                | Customer   | Account profile                              |
| `/dashboard/technician`                      | Technician | Technician overview                          |
| `/dashboard/technician/bookings`             | Technician | Assigned bookings and status actions         |
| `/dashboard/technician/services`             | Technician | Service management                           |
| `/dashboard/technician/availability`         | Technician | Weekly availability editor                   |
| `/dashboard/technician/profile`              | Technician | Public profile and skills editor             |
| `/dashboard/admin`                           | Admin      | Platform overview                            |
| `/dashboard/admin/users`                     | Admin      | User management                              |
| `/dashboard/admin/bookings`                  | Admin      | Booking monitoring                           |
| `/dashboard/admin/categories`                | Admin      | Category list and creation                   |

## Authentication and Session Handling

- `POST /api/auth/login` returns an access token and refresh token. The frontend immediately calls `GET /api/auth/me` with that token to load the user and role.
- Session state is kept in a Zustand store persisted to `localStorage` under `fixitnow.auth`.
- The access token and role are mirrored into JavaScript-readable cookies so `src/proxy.ts` can redirect protected routes before a page renders. These cookies are only a UI gate; the backend verifies the Bearer token and role on every API request.
- The API client sends `Authorization: Bearer <token>` on protected requests. A `401` response clears the session and signs the user out with a message.
- Registration does not sign the user in automatically; after creating an account the user is sent to the login page.
- The backend also exposes a refresh-token endpoint, but the current client session flow does not use it. When the access token expires, the user signs in again.

## Payment Flow

1. On an `ACCEPTED` booking, the customer opens the pay page and the frontend calls `POST /api/payments/create`.
2. The backend creates or reuses a pending payment record and a Stripe Checkout Session, then returns the hosted checkout URL.
3. The frontend stores a small pending-payment hint in `localStorage` and redirects to Stripe.
4. Stripe returns the customer to `/payment/success?session_id=...` after payment, or `/payment/cancel` when checkout is abandoned.
5. The backend webhook marks the payment `COMPLETED` and the booking `PAID`. The success screen matches the session id, polls the booking for a short period until the webhook is reflected, and refreshes booking and payment queries.
6. On cancellation, the booking stays `ACCEPTED` and the customer can retry payment.

For local Stripe testing, configure the backend Stripe keys, `APP_URL` and webhook forwarding. See [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md) for endpoint details.

## Project Structure

```text
src/
  app/                 App Router pages, layouts, loading and error boundaries
  components/          Feature and layout components grouped by domain
  lib/
    api.ts             Fetch wrapper, auth header and response handling
    api/               One module per backend resource
    auth-storage.ts    Token cookies and pending payment storage
    server-api.ts      Cached server-side fetches for public pages
    query-keys.ts      Shared TanStack Query keys
  providers/           React Query, session watcher and toaster setup
  store/               Zustand auth store
  types/               Shared API and domain types
  proxy.ts             Role-based route redirects
docs/
  API_INTEGRATION.md   Backend endpoint mapping and integration notes
```

## API Documentation

The frontend endpoint map, request payloads, query parameters, state handling and backend limitations are documented in [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md).
