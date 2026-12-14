# Event Ticketing and Catalog APIs

This project retains the original event-ticketing API and adds the Products, Categories and Reviews assignment. The catalog uses routes → controllers → services → models → PostgreSQL. The assignment message did not specify fields, so the catalog fields and rules below are implementation assumptions.

## Install and run

Requires Node.js 18 or newer and a PostgreSQL database. In the project terminal:

1. Run `npm install`.
2. Create or choose a PostgreSQL database for this project. Run `psql -U YOUR_USER -d YOUR_DATABASE -f database/schema.sql` to create the users and catalog tables. Use your own user and database name; do not run it against an unrelated database.
3. Copy `.env.example` to `.env` and replace its placeholders with your actual connection details. Set `JWT_SECRET` to a random secret of at least 32 characters. You can generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Alternatively, set `DATABASE_URL` in `.env` or the environment. `.env` is ignored by Git; do not commit credentials or the signing secret.
4. Run `npm start`. The server listens on port 3000 by default (`PORT` changes it).

## Authentication

Register with `POST /api/auth/register` and `{ "name": "Amina", "email": "amina@example.com", "password": "a-long-password" }`, or log in with `POST /api/auth/login` and `{ "email": "amina@example.com", "password": "a-long-password" }`. Both return a signed JWT that expires after one hour. Passwords are stored as salted hashes in PostgreSQL; the raw password is not stored.

Send the returned token on API requests as `Authorization: Bearer YOUR_TOKEN`. All `/api` routes other than registration and login require a valid token. The `/api/users`, `/api/events` and `/api/tickets` endpoints continue to load their sample records from `db.json` into memory; changes to those sample records reset when the server restarts. The registered login accounts are stored in PostgreSQL. Tickets require an existing `userId` and `eventId`, a positive integer `quantity`, and status `booked` or `cancelled`. Bookings cannot exceed event capacity.

The catalog connects to PostgreSQL when a catalog endpoint is used.

## Catalog endpoints

For each of `/api/categories`, `/api/products`, and `/api/reviews`:

- `GET /` lists all records; `GET /:id` fetches one.
- `POST /` creates a record; `PUT /:id` replaces its editable fields; `DELETE /:id` deletes it.
- Send JSON with `Content-Type: application/json`. Successful creates return 201; unknown records return 404; invalid input returns 400. Conflicting unique values, nonexistent related records, and attempts to delete a referenced category/product return 409. Delete dependent reviews before products, and products before categories.

Request bodies (example values only, not your data):

```json
// POST or PUT /api/categories
{"name":"Books","description":"Reading material"}
// POST or PUT /api/products (categoryId must exist)
{"name":"Notebook","description":"A notebook","price":12.50,"categoryId":1}
// POST or PUT /api/reviews (productId must exist)
{"productId":1,"author":"Reader","rating":5,"comment":"Useful"}
```

For PUT, send all required fields. Category and product `name`, product `price` and `categoryId`, and review `productId`, `author` and `rating` are required. `description` and `comment` are optional strings and default to empty strings (including on PUT). Price must be a non-negative JSON number with at most two decimal places; rating is an integer 1–5. PostgreSQL numeric prices may be returned as strings to preserve decimal precision. Category names must be unique.

## Tests

Run `npm test` for HTTP and database-layer tests using an in-memory PostgreSQL-compatible emulator; it does not require or modify your database. To additionally test against a real disposable PostgreSQL database, set `TEST_DATABASE_URL` to its connection URL and run `npm test`. Real-database tests use a transaction and temporary test schema and roll it back. The database user needs permission to create a schema. Never put credentials in source control.
