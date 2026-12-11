# Event Ticketing System API

## Run locally

1. Open this folder in VS Code.
2. In the VS Code terminal, run `npm install` (only needed once).
3. Run `npm start`.
4. Visit `http://localhost:3000` or use Postman with the endpoints below.

The API loads `db.json` into memory when it starts. Changes made through the API are temporary and reset when the server restarts.

## Endpoints

Use `/api/users`, `/api/events`, or `/api/tickets` with `GET`, `POST`, `PUT /:id`, and `DELETE /:id`. Each collection also supports `GET /:id`.

POST and PUT bodies must be JSON. Tickets require existing `userId` and `eventId`, a positive integer `quantity`, and status `booked` or `cancelled`. Bookings cannot exceed event capacity.
