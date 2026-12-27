# API Integration

This document describes how the FixItNow frontend connects to the FixItNow backend API, which endpoints power each screen, and how backend constraints are handled in the client.

## Base URL and Environment

- The API base URL is read from `NEXT_PUBLIC_API_URL`.
- If the variable is not set, the client falls back to `http://localhost:5000`.
- Trailing slashes are removed before requests are built.
- `.env.example` points to the deployed backend (`https://fix-it-now-lime.vercel.app`). Use `http://localhost:5000` in `.env.local` when working against a local backend.
- The same variable is used by browser requests and by server-side fetches in `src/lib/server-api.ts`.

## Response Envelope

All backend responses follow the same JSON shape:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Human readable message",
  "data": {},
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 42
  }
}
```

- `meta` is present on paginated list endpoints and also includes `totalPages`.
- Errors return `success: false` with a `message`. Development responses may also include a stack trace field that the frontend ignores.
- The frontend unwraps `data` for normal requests and keeps `data` plus `meta` for paginated requests.

## Fetch Layer

Main files:

- `src/lib/api.ts`: shared request helper, envelope handling, query string builder, 401 handling and pagination normalization.
- `src/lib/api/*.ts`: typed functions grouped by backend resource.
- `src/lib/server-api.ts`: public server-side fetches for cached pages.
- `src/lib/auth-storage.ts`: cookie and local storage helpers for tokens and pending payments.
- `src/lib/query-keys.ts`: shared TanStack Query keys.

Client behavior:

- Browser requests use `fetch` with `cache: "no-store"` and are wrapped in TanStack Query for caching and refetching in memory.
- Protected requests send `Authorization: Bearer <accessToken>`.
- Public requests pass `auth: false` and omit the Authorization header.
- `apiFetch` returns `response.data`. `apiFetchPaginated` returns `{ data, meta }` and falls back to a single-page meta object if the backend omits pagination metadata.
- `buildQueryString` drops `undefined`, `null` and empty-string values before building the query string.
- Network failures are converted to an error with status `0` and a friendly connection message.
- A `401` response clears the stored session only when a saved token was actually sent. This prevents a failed login attempt from wiping unrelated state.
- Non-2xx responses or `success: false` payloads throw `ApiError` with the backend message, which is shown through forms, inline error states or toasts.

Server-side behavior:

- `/` calls `getLandingData()` from `src/lib/server-api.ts`. The function is marked with `"use cache"` and `cacheLife("minutes")`.
- It requests categories, the six latest active services and up to 24 technicians in parallel. The four highest-rated technicians are selected by sorting the returned `averageRating` values in memory.
- `/technicians/[id]` calls `getTechnicianProfile(id)` during server rendering and calls `notFound()` when the backend returns `404`.
- Because these pages fetch at build/render time, the configured API must be reachable during `npm run build` and production rendering.

## Authentication

### Flow

1. `POST /api/auth/login` receives `{ email, password }` and returns `{ accessToken, refreshToken }`.
2. The client calls `GET /api/auth/me` with the new access token passed as an override, before saving the session.
3. The returned user, role, token and optional `technicianProfile` are stored in the Zustand auth store, which persists to `localStorage` under `fixitnow.auth`.
4. The token and role are also written to `fixitnow_token` and `fixitnow_role` cookies so `src/proxy.ts` can redirect `/dashboard/*` and `/auth/*` requests before a page renders.
5. Logout or an expired session clears local storage, both cookies and cached user data.

### Session notes

- The role cookie is only a UI routing gate. The backend checks the Bearer token and the current database role on every protected request.
- The backend login response also attempts to set auth cookies. The frontend does not rely on those cookies for API calls and sends the access token from its own storage as a Bearer header instead.
- The backend exposes `POST /api/auth/refresh-token`, but the current client does not call it. When the access token expires, the API client signs the user out and redirects to login.
- Registration via `POST /api/auth/register` creates an account but does not return tokens. The registration screen redirects to login after success.
- Admin accounts cannot be created through registration; the public registration form only offers `CUSTOMER` and `TECHNICIAN`.

## Endpoint Map

### Public browsing

| Method | Endpoint                 | Auth   | Frontend usage                                                                 |
| ------ | ------------------------ | ------ | ------------------------------------------------------------------------------ |
| `GET`  | `/api/categories`        | Public | Landing categories, browse filters, service and profile forms                  |
| `GET`  | `/api/services`          | Public | Landing latest services and `/services` service results                       |
| `GET`  | `/api/technicians`       | Public | Landing technicians and `/services` technician results                        |
| `GET`  | `/api/technicians/:id`   | Public | Technician profile page, booking panel, availability editor initial data       |

`GET /api/services` query parameters:

| Parameter   | Type   | Notes                                                        |
| ----------- | ------ | ------------------------------------------------------------ |
| `search`    | string | Case-insensitive match on title and description              |
| `categoryId`| string | Exact category id                                            |
| `location`  | string | Case-insensitive contains match                              |
| `minPrice`  | number | Minimum price                                                |
| `maxPrice`  | number | Maximum price                                                |
| `page`      | number | Defaults to `1`                                              |
| `limit`     | number | Defaults to `10`                                             |
| `sortBy`    | string | `createdAt` or `price`; defaults to `createdAt`              |
| `sortOrder` | string | `asc` or `desc`; defaults to `desc`                          |

The backend returns active services only, along with category and technician user details.

`GET /api/technicians` query parameters:

| Parameter   | Type   | Notes                                                              |
| ----------- | ------ | ------------------------------------------------------------------ |
| `search`    | string | Case-insensitive match on user name, bio and location              |
| `location`  | string | Case-insensitive contains match                                    |
| `categoryId`| string | Technicians with at least one service in that category             |
| `minPrice`  | number | Technicians with at least one service at or above the price        |
| `maxPrice`  | number | Technicians with at least one service at or below the price        |
| `minRating` | number | Filters on the computed `averageRating` after the database query   |
| `page`      | number | Defaults to `1`                                                    |
| `limit`     | number | Defaults to `10`                                                   |

The list response embeds services, availability and review ratings, and adds a computed `averageRating`.

The detail response embeds services, availability and full reviews with customer details, and also adds `averageRating`.

### Authentication and account

| Method | Endpoint                  | Auth          | Payload / response                                      | Frontend usage                              |
| ------ | ------------------------- | ------------- | ------------------------------------------------------- | ------------------------------------------- |
| `POST` | `/api/auth/register`      | Public        | `{ name, email, password, role }`                      | Registration form                           |
| `POST` | `/api/auth/login`         | Public        | `{ email, password }` -> `{ accessToken, refreshToken }` | Login form                                  |
| `GET`  | `/api/auth/me`            | Any role      | User with `technicianProfile` or `null`                | Session restore and technician profile data |
| `PUT`  | `/api/users/my-profile`   | Any role      | `{ name }`                                              | Customer and technician account name forms  |

`POST /api/users/my-profile` returns the updated user without `technicianProfile`, so the store merges the new name into the existing session user.

### Bookings

| Method  | Endpoint                    | Auth                  | Payload / notes                                                        | Frontend usage                                  |
| ------- | --------------------------- | --------------------- | ---------------------------------------------------------------------- | ----------------------------------------------- |
| `POST`  | `/api/bookings`             | Customer              | `{ serviceId, scheduledAt, notes? }`                                   | Booking panel on technician profile             |
| `GET`   | `/api/bookings`             | Customer, Technician, Admin | Role-scoped list                                                | Customer bookings, payment success lookup       |
| `GET`   | `/api/bookings/:id`         | Customer, Technician, Admin | Ownership-checked single booking                                | Customer pay page, success polling, technician actions |
| `PATCH` | `/api/bookings/:id/cancel`  | Customer              | No body                                                                | Customer booking cancellation                   |

Behavior:

- The backend derives the technician and price snapshot from the selected service.
- New bookings start in `REQUESTED`.
- Cancellation is rejected for bookings that are already `IN_PROGRESS`, `COMPLETED`, `CANCELLED` or `DECLINED`.
- The list endpoint is scoped by role: customers see their own bookings, technicians see bookings for their profile, administrators see all bookings.

Booking status lifecycle:

```text
REQUESTED -> ACCEPTED -> PAID -> IN_PROGRESS -> COMPLETED
          \-> DECLINED
Any eligible pre-work status -> CANCELLED (customer)
```

### Technician dashboard

| Method   | Endpoint                          | Auth       | Payload / notes                                                                 | Frontend usage                               |
| -------- | --------------------------------- | ---------- | ------------------------------------------------------------------------------- | -------------------------------------------- |
| `GET`    | `/api/technician/bookings`        | Technician | Own bookings                                                                     | Technician overview and bookings page        |
| `PATCH`  | `/api/technician/bookings/:id`    | Technician | `{ status }` where status is `ACCEPTED`, `DECLINED`, `IN_PROGRESS` or `COMPLETED` | Accept, decline, start and complete actions  |
| `GET`    | `/api/technician/services`        | Technician | Own services with category                                                       | Service management page                      |
| `POST`   | `/api/technician/services`        | Technician | `{ title, description, price, categoryId, location? }`                           | Add service dialog                           |
| `PATCH`  | `/api/technician/services/:id`    | Technician | Partial service fields, including `isActive`                                     | Edit, pause and resume actions               |
| `DELETE` | `/api/technician/services/:id`    | Technician | Fails if any booking references the service                                      | Delete service confirmation                  |
| `PUT`    | `/api/technician/profile`         | Technician | `{ bio?, experienceYears?, skills?, location? }`                                 | Technician public profile form               |
| `PUT`    | `/api/technician/availability`    | Technician | `{ slots: [{ dayOfWeek, startTime, endTime }] }`                                 | Weekly availability editor                   |

Technician notes:

- Status transitions accepted by the backend:
  - `ACCEPTED` or `DECLINED` only from `REQUESTED`.
  - `IN_PROGRESS` only from `PAID`.
  - `COMPLETED` only from `IN_PROGRESS`.
- Services with existing bookings cannot be deleted. The UI surfaces the backend message and keeps pause/resume available as the alternative.
- `PUT /api/technician/availability` replaces the entire weekly schedule in one transaction. The editor validates day range, time format, reversed ranges and overlaps before sending.
- The backend has no `GET` endpoints for technician profile or availability under `/api/technician`. Profile fields come from `GET /api/auth/me`, and the availability editor loads its initial slots from `GET /api/technicians/:profileId`.

### Payments

| Method | Endpoint                  | Auth     | Payload / response                                                         | Frontend usage                       |
| ------ | ------------------------- | -------- | -------------------------------------------------------------------------- | ------------------------------------ |
| `POST` | `/api/payments/create`    | Customer | `{ bookingId }` -> `{ sessionId, url }`                                    | Pay page for an accepted booking     |
| `GET`  | `/api/payments`           | Signed in | Payment list for the current customer with booking and service details     | Payment history and success lookup   |

Behavior:

- `POST /api/payments/create` requires the booking to belong to the customer and to be in `ACCEPTED` status.
- The backend creates or reuses a `PENDING` payment record for the booking, creates a Stripe Checkout Session and returns the hosted checkout URL.
- The backend rejects a new checkout when the booking already has a `COMPLETED` payment.
- Stripe return URLs are built by the backend from its `APP_URL` setting:
  - Success: `${APP_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`
  - Cancellation: `${APP_URL}/payment/cancel`
- The frontend saves `{ bookingId, amount, serviceTitle }` in `localStorage` under `fixitnow.pendingPayment` before redirecting to Stripe. This is only a fallback hint for the return screens.
- Stripe calls the backend webhook `POST /api/payments/confirm`. On `checkout.session.completed`, the backend marks the payment `COMPLETED` and the booking `PAID` inside one transaction. The webhook is server-to-server and is never called by the frontend.

Success screen behavior (`/payment/success`):

1. Reads `session_id` from the query string.
2. Loads the customer's payments and matches `stripeSessionId`.
3. Resolves the booking id from the matching payment, falling back to the stored pending payment.
4. Polls `GET /api/bookings/:id` every two seconds, up to 20 attempts, until the booking reaches a paid/revenue status.
5. Once confirmed, clears the pending payment and invalidates booking and payment queries.
6. If the webhook has not arrived after the polling window, shows an "awaiting confirmation" state instead of reporting a failed payment.
7. If the user is signed out, shows a sign-in link that returns to the same success URL.

Cancellation screen behavior (`/payment/cancel`):

- Shows a retry link when a pending payment is stored locally.
- The booking remains `ACCEPTED`, so the customer can start checkout again.

### Reviews

| Method | Endpoint        | Auth     | Payload                              | Frontend usage                    |
| ------ | --------------- | -------- | ------------------------------------ | --------------------------------- |
| `POST` | `/api/reviews`  | Customer | `{ bookingId, rating, comment? }`    | Review dialog on completed bookings |

Rules enforced by the backend:

- Only the customer who owns the booking can review it.
- The booking must be in `COMPLETED` status.
- Rating must be between 1 and 5.
- Each booking can receive only one review.

### Admin dashboard

| Method | Endpoint                    | Auth  | Payload / notes                                     | Frontend usage                     |
| ------ | --------------------------- | ----- | --------------------------------------------------- | ---------------------------------- |
| `GET`  | `/api/admin/users`          | Admin | Optional `?role=CUSTOMER\|TECHNICIAN\|ADMIN`        | User management                    |
| `PATCH`| `/api/admin/users/:id`      | Admin | `{ activeStatus: "ACTIVE" \| "BLOCKED" }`           | Block and unblock actions          |
| `GET`  | `/api/admin/bookings`       | Admin | All bookings with customer, technician and service  | Admin bookings page                |
| `GET`  | `/api/admin/categories`     | Admin | All categories sorted by name                       | Category management                |
| `POST` | `/api/admin/categories`     | Admin | `{ name, description? }`                            | Create category dialog             |

Admin notes:

- Blocked users are rejected by the backend auth middleware with a `403` message.
- The backend has no update or delete endpoints for categories.
- The backend returns users and bookings as plain arrays without search or pagination parameters. The admin screens filter and paginate those arrays in the browser.

## Backend Constraints and Client Adaptations

| Constraint                                                        | Frontend adaptation                                                                 |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Backend auth cookies are not used for cross-origin API calls     | Store token in client storage, mirror token/role to cookies for routing, send Bearer header on requests |
| Next.js proxy cannot read `localStorage`                          | Mirror token and role to JavaScript-readable cookies for route redirects            |
| No refresh-token handling in the client                           | Clear session on `401` and redirect to login                                        |
| `averageRating` is computed after the technician query            | Never request `sortBy=averageRating`; select "Top rated" results in memory          |
| No server-side search or pagination for admin users and bookings  | Filter and paginate client-side; role filtering still uses `?role=`                 |
| No `GET` endpoints for technician profile or availability         | Read profile from `/api/auth/me` and availability from `/api/technicians/:profileId` |
| Categories have list and create endpoints only                    | Show category management without edit or delete controls                            |
| Services with bookings cannot be deleted                          | Keep pause/resume controls and show the backend deletion error                      |
| Stripe webhook may arrive after the redirect                      | Poll the booking on the success screen and show a neutral pending state              |
| Landing data is cached for minutes on the server                  | Fresh admin/category changes appear on the landing page after cache refresh         |

## Local Integration Checklist

1. Start the backend on `http://localhost:5000` and confirm its database is reachable.
2. Set `NEXT_PUBLIC_API_URL=http://localhost:5000` in `.env.local`.
3. Confirm the backend `APP_URL` points to `http://localhost:3000` so Stripe returns to the correct frontend routes.
4. Configure `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and `STRIPE_CURRENCY` on the backend.
5. Forward Stripe events to the backend webhook during local payment testing.
6. Run `npm run typecheck`, `npm run lint` and `npm run build` in the frontend.
7. Sign in with one account per role and verify the customer, technician and admin dashboards.
