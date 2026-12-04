# Library Management System

A full-stack library management application designed to support access to learning resources and study spaces. The project aligns with **UN Sustainable Development Goal 4: Quality Education** by helping patrons discover library materials, manage reading lists, request books, and reserve study spaces.

> **Capstone status:** The weekly study-space booking calendar API and React interface have been added to the current feature branch. Automated test/build verification and production deployment are still pending. The API and frontend have not yet been deployed publicly. Live URLs and final screenshots must be added after deployment and final QA.

## Current functionality

### Backend API
- User authentication using JWT.
- Role-based access for patrons and librarians.
- Book and genre catalog endpoints, with librarian-only catalog mutations.
- Patron borrow requests and librarian workflow for reviewing requests.
- Borrow lifecycle tracking: pending, approved, rejected, borrowed, and returned.
- Due-date handling and overdue fine calculation.
- Study-space listing and booking requests.
- Authenticated weekly study-space calendar showing occupied pending and confirmed slots without exposing other patrons' identities.
- Booking overlap validation to prevent conflicting active reservations.

### Frontend
- React application with book catalog and book detail pages.
- Login and registration pages.
- Reading-list state managed through React context and browser storage.
- Protected study-space booking page connected to the API, including real space selection and booking submission.
- Weekly availability calendar with previous/next-week navigation.
- API requests handled through Axios, with JWT attached to authenticated requests.

### Advanced capstone feature — weekly study-space booking calendar
- Authenticated API endpoint: `GET /bookings/calendar?from=YYYY-MM-DD&to=YYYY-MM-DD` (maximum seven-day range).
- Displays pending and confirmed occupied slots for each available space.
- Hides other patrons' identities from the calendar response.
- React interface supports week navigation and submits booking requests to `POST /bookings`.
- Automated unit and HTTP endpoint tests have been added; run the test and build commands below before treating the feature as verified.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS 4, Axios |
| Backend | NestJS, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma 6 |
| Authentication | JWT |
| Testing | Vitest; Jest configuration is also present in the API |

## Repository structure

```text
library-management-system/
├── api/       # NestJS API, Prisma schema and tests
└── client/    # React + Vite frontend
```

## Prerequisites

- Node.js and npm
- PostgreSQL database
- Git

## Local setup

### 1. Clone the repository

```bash
git clone https://github.com/bazumanu1/library-management-system.git
cd library-management-system
git checkout feature/borrow-tracking-space-bookings
```

### 2. Configure and run the API

```bash
cd api
npm install
```

Copy `.env.example` to `.env` and set the following values for your own environment:

- `DATABASE_URL`: PostgreSQL connection string.
- `JWT_SECRET`: a long, random secret.
- `PORT`: API port (defaults to 3000).
- `BORROW_PERIOD_DAYS`: optional borrowing period (defaults to 14).
- `BORROW_FINE_RATE_PER_DAY`: optional daily fine rate (defaults to 20).

Do not commit real credentials or secrets.

Run the database migrations and start the API:

```bash
npx prisma migrate deploy
npm run start:dev
```

The local API is expected at `http://localhost:3000`.

### 3. Configure and run the frontend

Open a second terminal:

```bash
cd client
npm install
```

Create a client `.env` file and set:

```env
VITE_API_URL=http://localhost:3000
```

Then run:

```bash
npm run dev
```

Vite prints the local frontend URL in the terminal.

## Tests and quality checks

From the `api/` directory:

```bash
npm test
npm run test:e2e
npm run build
```

The repository includes unit tests for the borrowing fine-calculation logic. Run the commands above in the current checkout and record the actual results before submission. Add end-to-end tests for authentication/role protection, borrow-request transitions, and booking-overlap rejection before treating capstone testing as complete.

## Deployment

Deployment is not yet complete. See [DEPLOYMENT.md](./DEPLOYMENT.md) for the deployment checklist. Replace the placeholders below only after both services are publicly reachable and tested.

- Frontend URL: **Pending deployment**
- Backend URL: **Pending deployment**

## Screenshots

Add genuine screenshots of the running application to a `screenshots/` directory and embed them here after final UI review. Do not use mock screenshots as evidence of a deployed application.

## Individual contributions

See [CONTRIBUTIONS.md](./CONTRIBUTIONS.md). This project is being completed independently, and the contribution record reflects that arrangement accurately.
