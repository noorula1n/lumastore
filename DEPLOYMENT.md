# LumaStore: Docker Deployment and CI/CD Pipeline

**Student:** Noor ul Ain (241945)

- **Live store:** https://lumastore-frontend-production.up.railway.app
- **Repository:** https://github.com/noorula1n/lumastore

## Docker configuration
| File | Purpose |
|---|---|
| `backend/Dockerfile` | Multi-stage image for the NestJS API |
| `frontend/Dockerfile` | Builds React and serves it with Nginx |
| `frontend/nginx.conf.template` | Serves the site and forwards `/api` to the backend |
| `docker-compose.yml` | Runs migration, backend and frontend locally |
| `.github/workflows/ci-cd.yml` | CI/CD pipeline (GitHub Actions) |

## Architecture
```
Browser -> frontend (Nginx + React, Railway) --/api--> backend (NestJS, Railway) --> Neon PostgreSQL
```

## CI/CD pipeline
```
push to main
  -> backend-test (typecheck, build, tests on a temporary PostgreSQL) + frontend-build
  -> docker (build both images, push to GitHub Container Registry)
  -> deploy (migrate Neon, redeploy both Railway services, check the live URL)
```
- If a test or build fails, nothing is deployed.
- Pull requests are tested and built but not deployed.

## Railway services
| Service | Image | Variables | Port |
|---|---|---|---|
| `lumastore-backend` | `ghcr.io/noorula1n/lumastore-backend:latest` | `DATABASE_URL`, `DB_SSL`, `JWT_SECRET`, `PORT` | 3000 |
| `lumastore-frontend` | `ghcr.io/noorula1n/lumastore-frontend:latest` | `BACKEND_URL`, `PORT` | 80 |

## GitHub settings
- **Secrets:** `NEON_DATABASE_URL`, `RAILWAY_TOKEN`
- **Variable:** `FRONTEND_URL`

## Run locally
Create `backend/.env` from `backend/.env.example`, then:
```
docker compose up --build -d
```
Open http://localhost:8080.
