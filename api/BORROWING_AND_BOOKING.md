# Borrowing and booking configuration

`BORROW_PERIOD_DAYS` configures the number of days allowed from request creation until the due date (defaults to 14). `BORROW_FINE_RATE_PER_DAY` configures the daily fine in the system's currency units (defaults to 20, e.g. KSh 20). Set these in the deployment environment to apply the library's approved policy; the defaults are explicit and can be overridden without changing code.

Fines count UTC calendar days after the due date; returning on the due date or earlier has no fine. Booking dates use `YYYY-MM-DD`; start/end times use 24-hour `HH:mm` and are stored as UTC time values.

The API uses the existing JWT authentication and librarian role guard. The reading-list UI remains unchanged; patrons can submit a request to `POST /borrow-requests` with `{ "bookId": number }`.
