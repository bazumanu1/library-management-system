# Borrowing and booking configuration

`BORROW_PERIOD_DAYS` configures the number of days allowed from request creation until the due date (defaults to 14). `BORROW_FINE_RATE_PER_DAY` configures the daily fine in the system's currency units (defaults to 20, e.g. KSh 20). Set these in the deployment environment to apply the library's approved policy; the defaults are explicit and can be overridden without changing code.

Fines count UTC calendar days after the due date; returning on the due date or earlier has no fine. Booking dates use `YYYY-MM-DD`; start/end times use 24-hour `HH:mm` and are stored as UTC time values.

The API uses the existing JWT authentication and librarian role guard. Patrons submit a request to `POST /borrow-requests` with `{ "bookId": number }`.

## Library spaces

The schema migration creates the `Space` table but intentionally does not insert example data. The seed script safely ensures two sample spaces (`Quiet Study Room` and `Group Study Room`) by checking for each name before inserting it; it does not delete records or replace existing administrator-edited records. Run `npx prisma db seed` from `api/` after migration if sample spaces are wanted.

Librarians manage spaces through the authenticated, librarian-only API: `GET /spaces`, `GET /spaces/:id`, `POST /spaces`, `PATCH /spaces/:id`, and `DELETE /spaces/:id`. The create/update payload fields are `name`, `description`, `capacity`, `location`, and `isAvailable`; deleting a space with bookings is rejected, so mark it unavailable instead. Space management is API-only; no admin UI is included.
