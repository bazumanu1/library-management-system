# Deployment Guide

## Current deployment status

**Not deployed yet.** The frontend and backend do not currently have verified public production URLs. This document is a deployment runbook; update the deployment record with the actual provider, URL, date, configuration, and issues only after completing each step.

## Architecture

- **API:** NestJS application in `api/`, connected to PostgreSQL through Prisma.
- **Frontend:** React + Vite application in `client/`.
- **Production API URL:** Pending.
- **Production frontend URL:** Pending.

## 1. Prepare the database

1. Use a managed PostgreSQL database accessible to the API hosting provider.
2. Keep the database connection string private.
3. Configure the API environment variable `DATABASE_URL`.
4. Apply committed migrations during deployment with:

```bash
npx prisma migrate deploy
```

Do not run development migrations against production unless intentionally creating and reviewing a migration.

## 2. Deploy the API

The API service should use `api/` as its working directory/root directory.

Typical build and start commands:

```bash
npm install
npx prisma generate
npm run build
npm run start:prod
```

Configure these environment variables in the hosting dashboard:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Long, random production secret |
| `PORT` | Port supplied by the hosting platform, where required |
| `BORROW_PERIOD_DAYS` | Optional borrowing period |
| `BORROW_FINE_RATE_PER_DAY` | Optional fine rate per overdue day |

Check the NestJS bootstrap configuration and hosting provider's port requirements before going live. Configure CORS to allow the exact production frontend origin. Do not use a wildcard origin with credentialed requests.

After deployment, verify the API's root/health response and test authentication, catalog access, borrowing, and booking endpoints against the production database.

## 3. Deploy the frontend

The frontend service should use `client/` as its working directory/root directory.

Typical commands:

```bash
npm install
npm run build
```

Publish the generated `dist/` directory using a static hosting provider.

Copy `client/.env.example` to `client/.env` for local development. Set the frontend environment variable in the hosting dashboard at build time:

```env
VITE_API_URL=https://YOUR-PUBLIC-API-URL
```

Replace the example value with the real API URL. Rebuild/redeploy after changing environment variables. Configure the hosting provider to serve the React application entry point for client-side routes.

## 4. Production verification checklist

- [ ] API is publicly reachable over HTTPS.
- [ ] Frontend is publicly reachable over HTTPS.
- [ ] Frontend uses the production API URL, not localhost.
- [ ] API CORS allows the production frontend origin.
- [ ] Database migrations are applied successfully.
- [ ] Registration and login work.
- [ ] Patron and librarian permissions are enforced.
- [ ] Catalog browsing works.
- [ ] Borrow requests and librarian status changes work.
- [ ] Booking creation works.
- [ ] Overlapping active bookings are rejected.
- [ ] No secrets are committed to Git.
- [ ] Browser console and API logs have been checked.

## 5. Deployment record — complete after deployment

| Item | Actual result |
|---|---|
| API hosting provider | Pending |
| API public URL | Pending |
| Frontend hosting provider | Pending |
| Frontend public URL | Pending |
| Database provider | PostgreSQL provider to be recorded |
| Deployment date | Pending |
| Issues encountered and resolutions | Record actual issues here |

Do not report deployment as complete until the public frontend can successfully communicate with the public API and the critical user flows have been tested.
