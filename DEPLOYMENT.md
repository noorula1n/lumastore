# LumaStore: Docker Deployment and CI/CD Pipeline

**Student:** Noor ul Ain (241945)

## Files added (application code is unchanged)
| File | Purpose |
|---|---|
| `backend/Dockerfile` | Multi-stage image for the NestJS API |
| `frontend/Dockerfile` | Builds React, serves it with Nginx |
| `frontend/nginx.conf.template` | Serves the site and forwards `/api` to the backend |
| `docker-compose.yml` | Migration, backend and frontend with one command |
| `.github/workflows/ci-cd.yml` | CI/CD pipeline (GitHub Actions) |
| `.dockerignore`, `.gitignore` | Keep `node_modules` and `.env` out of images and Git |

## Architecture
```
Browser -> frontend container (Nginx + React) --/api--> backend container (NestJS) --> Neon PostgreSQL
```

## CI/CD pipeline
```
git push to main
   |
   +-> backend-test   (typecheck, build, e2e tests on a temporary PostgreSQL) --+
   +-> frontend-build (production React build) ---------------------------------+
                                                                               v
                                 docker  (build both images, push to GHCR, tagged with commit SHA)
                                                                               v
                                 deploy  (migrate Neon -> deploy to Render -> check the live URL)
```
- A failed test or build stops the pipeline, so broken code is not deployed.
- Pull requests are tested and built but never pushed or deployed.
- Secrets are stored in GitHub and Render, never in the code.
- Rollback: redeploy an older SHA-tagged image in Render.

## Part A: Run locally with Docker
1. Install Docker Desktop and start it.
2. In Neon, open your project, click **Connect** and copy the connection string.
3. Copy `backend/.env.example` to `backend/.env` and set:
   ```
   DATABASE_URL=postgresql://USER:PASSWORD@HOST/DBNAME
   DB_SSL=true
   JWT_SECRET=any-long-random-text-of-32-or-more-characters
   ```
   Delete everything from `?` onwards in the Neon string.
4. From the `LumaStore` folder:
   ```
   docker compose up --build -d
   docker compose run --rm migrate node dist/database/seed.js
   ```
   The second command adds demo data and skips itself if data already exists.
5. Open http://localhost:8080 (login `customer1@lumastore.test` / `Customer123`).

Useful: `docker compose ps`, `docker compose logs -f backend`, `docker compose down`.

## Part B: CI/CD and cloud deployment
1. Create an empty GitHub repository. The **contents of `LumaStore`** must be at its root:
   ```
   git init
   git add .
   git commit -m "Docker and CI/CD"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/lumastore.git
   git push -u origin main
   ```
2. Open the **Actions** tab. Tests and image push run; `deploy` is skipped this first time.
3. On your GitHub profile open **Packages**, and for both `lumastore-backend` and `lumastore-frontend` set visibility to **Public**.
4. In Render choose **New > Web Service > Existing Image** (free instance):

   | Service | Image | Environment variables |
   |---|---|---|
   | Backend | `ghcr.io/your_username/lumastore-backend:latest` | `DATABASE_URL`, `DB_SSL=true`, `JWT_SECRET` |
   | Frontend | `ghcr.io/your_username/lumastore-frontend:latest` | `BACKEND_URL=https://your-backend.onrender.com` (no slash at the end) |

   Use your username in lowercase.
5. Copy each service's **Deploy Hook** (service Settings).
6. In GitHub: **Settings > Secrets and variables > Actions**
   - Secrets: `NEON_DATABASE_URL` (same string as `.env`), `RENDER_BACKEND_HOOK`, `RENDER_FRONTEND_HOOK`
   - Variables: `FRONTEND_URL=https://your-frontend.onrender.com` (no slash at the end)
7. **Actions > LumaStore CI/CD > Run workflow**. All jobs should turn green. Later, every push to `main` deploys automatically.

Free Render services sleep when idle, so the first visit can take about a minute.

## Screenshots to submit
1. `docker compose ps` and the store at localhost:8080
2. Green pipeline in the Actions tab
3. The two packages in GHCR
4. The live Render URL with products showing
