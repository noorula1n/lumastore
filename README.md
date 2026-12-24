# LumaStore - Full Stack E-commerce (React + NestJS + PostgreSQL)

**Student:** Noor ul Ain  **Roll number:** 241945  **Course:** Full Stack Web Development (CS-301), Fall 2026

```
LumaStore/
  backend/    NestJS + TypeORM + PostgreSQL API   (same structure as the FixFlow project)
  frontend/   React (Vite) app that calls the API
```

## Run it
**1. Backend** (details and cloud database steps: `backend/README.md`)
```bash
cd backend
npm install
npm run setup:env          # creates .env; then put your PostgreSQL details (or DATABASE_URL) in it
npm run db:migrate         # create tables
npm run db:seed            # demo data
npm run start:dev          # http://localhost:3000/api
```
**2. Frontend**
```bash
cd frontend
npm install
npm run dev                # http://localhost:5173
```

Demo logins: `customer1@lumastore.test` / `Customer123` (customer), `admin@lumastore.test` / `Admin1234` (admin, API only).

## How frontend and backend are connected
| Screen | API call |
|---|---|
| Home - Featured Products | `GET /api/products` (read from PostgreSQL) |
| Signup / Login | `POST /api/auth/register`, `POST /api/auth/login` (JWT token) |
| Cart | stays in the browser (`localStorage`) |
| Checkout - Place Order | `POST /api/orders` (needs login; sends only product ids and quantities, the server prices the order) |
| My Orders | `GET /api/orders`, `POST /api/orders/:id/cancel` |

Everything is explained in `backend/README.md` and `backend/docs/ARCHITECTURE.md`.
