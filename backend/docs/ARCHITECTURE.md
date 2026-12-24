# Architecture and concurrency (LumaStore backend)

## Modules
`AppModule` imports `ConfigModule` (global), `DatabaseModule`, `UsersModule`, `AuthModule`, `ProductsModule` and `OrdersModule`. `DatabaseModule` opens the one PostgreSQL connection pool (`TypeOrmModule.forRootAsync`, options from `src/database/database.config.ts`). Each feature module registers only the entities it needs with `TypeOrmModule.forFeature([...])`. Controllers do HTTP only (routes, roles, DTOs, status codes); services hold all rules and talk to PostgreSQL through TypeORM repositories and entity managers.

## Database layer (`src/database/`)
| File | Purpose |
|---|---|
| `database.config.ts` | Builds the TypeORM options from `DB_*` (or `DATABASE_URL`) environment variables, `DB_SSL` for cloud servers, `synchronize: false` |
| `entities/*.entity.ts` | `UserEntity`, `ProductEntity`, `OrderEntity`, `OrderItemEntity` |
| `migrations/1797638400000-InitialSchema.ts` | SQL that creates all tables, foreign keys, CHECK constraints and indexes |
| `data-source.ts` | DataSource used by the TypeORM migration commands |
| `check.ts` | `npm run db:check` - connection and pending-migration check |
| `seed.ts` | `npm run db:seed` (only when empty) and `npm run db:reset` (wipe and reseed) |

Tables: `users`, `products`, `orders`, `order_items`. Integrity is enforced by the database as well as by the services: unique email, price >= 0, rating 1-5, quantity 1-99, role / status / payment CHECK constraints, and foreign keys with `RESTRICT` (orders -> users), `CASCADE` (order_items -> orders) and `SET NULL` (order_items -> products).

`order_items` stores `product_name` and `unit_price` as copies taken at purchase time. Changing a product's price later never changes an old order, and deleting a product does not delete order history (`product_id` becomes NULL).

## Money
Prices are `numeric(10,2)` in PostgreSQL. PostgreSQL returns `numeric` as a string, so `numericTransformer` converts it to a JS number in the entities, and totals are rounded to 2 decimals with `money()`.

## How an order is priced (security)
The client sends only `productId` and `quantity` for each line. `CreateOrderDto` (with `forbidNonWhitelisted`) rejects any extra field, so a client cannot send `price` or `total`. `OrdersService.create` reads the prices from `products` inside a transaction, calculates `subtotal`, adds the shipping fee and saves the order and its items in the same transaction. If any step fails the whole order is rolled back. Duplicate lines for one product are merged. Inactive or unknown products give 404.

## Concurrency strategy
Order status changes (customer cancel, admin update) run in one transaction. The order row is locked with `SELECT ... FOR UPDATE` (`lock: { mode: 'pessimistic_write' }`) before the transition check, so two requests for the same order queue on the lock. The second one resumes after the first has committed, sees the new status and is rejected with 409. Test: `two simultaneous cancels of the same order: exactly one succeeds`. Order creation needs no lock because it does not depend on a shared counter (there is no stock quantity in this store).

| Action | Rows locked | Check done under the lock |
|---|---|---|
| customer cancel | the order row | owner, status is PENDING, transition allowed |
| admin status update | the order row | transition allowed |

Allowed transitions: PENDING -> PROCESSING / CANCELLED, PROCESSING -> SHIPPED / CANCELLED, SHIPPED -> DELIVERED. DELIVERED and CANCELLED are final.

## Request flow (Nest order)
Middleware (`RequestIdMiddleware`: request id, `X-Request-Id` header, one log line per response) -> Guards (`JwtAuthGuard`, then `RolesGuard`) -> Interceptor (`ResponseInterceptor` wraps `{ success, data, requestId }`) -> Pipes (`ValidationPipe`, `PositiveIntPipe`) -> Controller -> Service. `JwtAuthGuard` and `RolesGuard` are global (`APP_GUARD`): every route needs a token unless it has `@Public()`. Public routes: `POST /auth/register`, `POST /auth/login`, `GET /products`, `GET /products/:id`.

## Frontend connection
The React app talks to this API only through `frontend/src/api.js`. In development, Vite proxies `/api` to `http://localhost:3000`. For a deployed backend, set `VITE_API_URL` and `CLIENT_ORIGIN` (CORS). The JWT is kept in `localStorage`; an expired token (401) logs the user out.
