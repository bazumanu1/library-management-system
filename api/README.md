# Library Management API

## Setup and verification

From `api/`, install dependencies with `npm ci`, configure `DATABASE_URL`, `JWT_SECRET`, and `PORT` using your local environment (do not commit `.env`), then run `npx prisma migrate dev --name add_borrow_tracking_and_space_bookings` for a development database or `npx prisma migrate deploy` in controlled deployment. Do not reset a database. Generate Prisma Client using `npx prisma generate`.

Optional borrowing policy settings in `.env`/deployment configuration:

- `BORROW_PERIOD_DAYS=14` — borrowing period in days.
- `BORROW_FINE_RATE_PER_DAY=20` — fine per overdue UTC calendar day, in the configured currency units (KSh 20 by default).

The fine is zero when returned on or before due date; after that, overdue UTC calendar days are multiplied by the configured daily rate.

## Borrow requests and roles

- `POST /borrow-requests` — authenticated patrons; body `{ "bookId": 1 }`; user ID is taken from JWT. New requests are `PENDING`.
- `GET /borrow-requests` and `GET /borrow-requests/:id` — `LIBRARIAN` only; optional `?status=PENDING` on list.
- `PATCH /borrow-requests/:id` — `LIBRARIAN` only; valid transitions: `PENDING -> APPROVED|REJECTED`, `APPROVED -> BORROWED|REJECTED`, `BORROWED -> RETURNED`.

The API never returns password hashes in these routes.

## Spaces and bookings

All `/spaces` endpoints require a valid JWT. `GET /spaces` and `GET /spaces/:id` are available to authenticated patrons for discovery. The write endpoints `POST /spaces`, `PATCH /spaces/:id`, and `DELETE /spaces/:id` require `LIBRARIAN`. Deletion is rejected with HTTP 409 when bookings exist; mark the space unavailable instead.

- `POST /bookings` — authenticated patron; requires `spaceId`, `bookingDate` (`YYYY-MM-DD`), `startTime` and `endTime` (`HH:mm`). The service rejects past times, unavailable spaces, invalid ordering and overlapping `PENDING`/`CONFIRMED` bookings.
- `GET /bookings`, `GET /bookings/:id`, and `PATCH /bookings/:id` — `LIBRARIAN` only.

## Sample spaces

The seed script adds sample spaces through a safe check-before-create lookup and never deletes or overwrites pre-existing records. Run `npx prisma db seed` from `api/` only against a database you intend to seed; do not run it automatically against production. Additional spaces can be added by a librarian using `POST /spaces` with `name`, `capacity`, and optional `description`, `location`, and `isAvailable`.

## Tests

- `npm run test:jest` — fine-calculator Jest unit test.
- `npm test` — existing and added Vitest tests.
- `npm run build` — production compilation.
