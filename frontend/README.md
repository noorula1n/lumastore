# LumaStore - Frontend (React + Vite)

React version of the LumaStore HTML pages, connected to the NestJS API in `../backend`.

```bash
npm install
npm run dev        # http://localhost:5173  (backend must be running on http://localhost:3000)
npm run build      # production build in dist/
```

In development the Vite dev server proxies `/api` to `http://localhost:3000`, so no CORS setup is needed. To use a deployed backend, copy `.env.example` to `.env` and set `VITE_API_URL=https://your-backend/api` (and set `CLIENT_ORIGIN` on the backend to this app's URL).

## Structure
| Path | Purpose |
|---|---|
| `src/api.js` | the only place that calls the backend (fetch wrapper, token, error messages) |
| `src/context/AuthContext.jsx` | register / login / logout, JWT in `localStorage`, auto logout on 401 |
| `src/context/CartContext.jsx` | cart state (add, quantity, remove, totals), saved in `localStorage` |
| `src/pages/` | Home (products from the database), Cart, Checkout (places the order), Orders (history + cancel), Login, Signup |
| `src/components/` | Navbar, Footer, ProductCard, Stars |

Routes: `/` `/cart` `/checkout` `/login` `/signup` `/orders`
