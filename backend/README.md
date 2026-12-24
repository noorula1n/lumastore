# LumaStore - Backend (NestJS + PostgreSQL + TypeORM)

**Student:** Noor ul Ain  **Roll number:** 241945  **Course:** Full Stack Web Development (CS-301), Fall 2026

Tested with: Node.js v22 (Node 18+ works), NestJS 10.4.x, TypeScript 5.x, npm 10, PostgreSQL 16 (14+ works).

**AI/tool acknowledgement:** NestJS and TypeORM docs, the instructor's NestJS + PostgreSQL example project, bcryptjs, class-validator, class-transformer, @nestjs/jwt. AI assistance was used for the initial code; I can explain and modify every feature.

## Setup
```bash
npm install
npm run setup:env       # creates .env with a random JWT_SECRET (does not overwrite an existing .env)
```
Open `.env` and set the database values (see below), then:
```bash
npm run db:check        # can NestJS reach PostgreSQL?
npm run db:migrate      # creates the tables
npm run db:seed         # inserts demo data (only if the database is empty)
npm run start:dev       # API on http://localhost:3000/api   (or: npm run build && npm run start:prod)
```
`npm run db:reset` wipes every table and reseeds (use it before a fresh Postman run). `npm run db:revert` undoes the last migration.

### Database: local PostgreSQL
Create an empty database, e.g. `CREATE DATABASE lumastore;`, then set `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE` in `.env`.

### Database: cloud PostgreSQL (Neon, Supabase, Render, Railway)
1. Create a free PostgreSQL project in the provider's dashboard.
2. Copy the connection string and put it in `.env`: `DATABASE_URL=postgresql://user:password@host:5432/dbname` and set `DB_SSL=true`. `DATABASE_URL` takes priority over the `DB_HOST`... values.
3. Run `npm run db:check`, `npm run db:migrate`, `npm run db:seed` as above.

If you get a certificate / SSL error, remove `?sslmode=require` from the end of the URL (`DB_SSL=true` already turns SSL on).

### `.env`
`PORT` (default 3000), `JWT_SECRET` (required), `JWT_EXPIRES_IN` (default 1h), `BCRYPT_ROUNDS` (default 10), `CLIENT_ORIGIN` (allowed frontend origin(s) for CORS, comma separated; empty = allow all), `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`, `DATABASE_URL` (optional), `DB_SSL` (`true` for cloud servers), `DB_LOGGING`, `DB_POOL_SIZE` (default 10), `DB_TEST_DATABASE` (default `lumastore_test`).

## Seed
The admin account exists only through the seed; there is no public route that creates an admin (`/auth/register` always creates a CUSTOMER). Seed: 2 customers, 1 admin, the 8 store products, and 1 delivered demo order for customer1.

| Email | Password | Role |
|---|---|---|
| customer1@lumastore.test / customer2@lumastore.test | Customer123 | CUSTOMER |
| admin@lumastore.test | Admin1234 | ADMIN |

## Tables
| Table | Entity | Stores |
|---|---|---|
| `users` | `UserEntity` | accounts, roles, password hashes |
| `products` | `ProductEntity` | name, category, price, rating, badge, image, active flag |
| `orders` | `OrderEntity` | customer and delivery details, payment method, status, subtotal / shipping / total |
| `order_items` | `OrderItemEntity` | one row per product in an order (name and price copied at purchase time) |

Useful queries: `SELECT id, user_id, status, total FROM orders ORDER BY id;` and `SELECT order_id, product_name, unit_price, quantity FROM order_items ORDER BY id;`

## Endpoints (all under `/api`)
Success: `{ "success": true, "data": ..., "requestId": "..." }`. Errors: standard Nest JSON (`statusCode`, `message`, `error`).

| Method + route | Who | Notes / sample body |
|---|---|---|
| POST /auth/register | public | `{"fullName":"Noor Test","email":"a@b.com","password":"Passw0rd1"}` -> 201, always CUSTOMER |
| POST /auth/login | public | `{"email","password"}` -> 200 `{accessToken, user, ...}` |
| GET /auth/me | any user | the logged-in user |
| GET /products | public | active products. `?category=Beauty&search=watch` |
| GET /products/:id | public | one product |
| POST /products, PATCH /products/:id | admin | `{"name","category","price","imageUrl","rating","badge","badgeClass","active"}`; PATCH `{"active":false}` hides a product |
| POST /orders | customer | see below. -> 201 with calculated totals |
| GET /orders | scoped | customer: own orders. admin: all orders |
| GET /orders/:id | scoped | order + items. Another customer's order -> 404 |
| POST /orders/:id/cancel | owner | PENDING -> CANCELLED |
| PATCH /orders/:id/status | admin | `{"status":"PROCESSING"}`; allowed steps in `docs/ARCHITECTURE.md` |

`POST /orders` body (no prices: the server calculates them from the database):
```json
{
  "firstName": "Noor", "lastName": "Ain", "email": "noor@example.com",
  "phone": "+92 300 1234567", "address": "House 1, Street 2",
  "city": "Islamabad", "postalCode": "44000", "paymentMethod": "COD",
  "items": [ { "productId": 1, "quantity": 2 }, { "productId": 3, "quantity": 1 } ]
}
```
Status codes: 201 create, 200 reads/actions, 400 validation, 401 auth, 403 forbidden, 404 missing, 409 invalid status change.

## Testing evidence
- `npm test` - 21 e2e tests against a real PostgreSQL database: accounts and tokens, public product list / filters, admin-only product changes, order pricing from the database, rejected client prices, merged duplicate lines, ownership (404 for other customers), order lifecycle, a concurrency test (row lock), and `test/persistence.e2e-spec.ts` (data survives an application restart).
- The tests need a **separate** empty database: create `lumastore_test` (or set `DB_TEST_DATABASE`). On every run the tests apply the migration, wipe that database and reseed it. They refuse to run unless the database name contains `test`, so the real data is never touched.
- Postman: import `postman/LumaStore.postman_collection.json` + `postman/LumaStore.postman_environment.json`, run `npm run db:reset`, start the server, run the collection in order (38 requests, 56 assertions; verified with newman on PostgreSQL 16). Variables hold `baseUrl` and the tokens.
- Architecture, database and concurrency explanation: `docs/ARCHITECTURE.md`.

## Design decisions / known limitations
- Checkout requires a logged-in customer (guest checkout is not supported). The cart itself lives in the browser (`localStorage`); only the final order is stored in PostgreSQL.
- There is no stock quantity, so orders cannot "oversell"; the concurrency control is on order status changes.
- Shipping is a flat $10 (`SHIPPING_FEE` in `orders.service.ts`).
- Card payment is a label only: no card details are collected or stored and no payment gateway is connected.
- Passwords max 72 chars (bcrypt limit; non-ASCII characters can exceed 72 bytes).
- `DB_SSL=true` skips certificate verification (`rejectUnauthorized: false`), which is common for managed databases; use the provider's CA certificate for stricter checks.
- Refresh tokens / logout revocation not implemented.
