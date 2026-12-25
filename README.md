# Portfolio-Website

FastAPI + PostgreSQL backend for a portfolio website.

## Run locally

```bash
cp .env.example .env        # first time only, then set the password and API key
docker compose up --build
```

- API docs: http://localhost:8001/docs
- Health check: http://localhost:8001/health
- PostgreSQL: localhost:5434

The port numbers come from `API_PORT` and `DB_PORT` in `.env`.

## Endpoints

All under `/api/v1`. "Admin" means the request needs the `X-API-Key` header.

| Method | Path | Access |
|---|---|---|
| GET | `/portfolio` (everything for the home page) | public |
| GET | `/profile` | public |
| PUT | `/profile` | admin |
| GET | `/{section}`, `/{section}/{id}` | public |
| POST | `/{section}` | admin |
| PATCH, DELETE | `/{section}/{id}` | admin |
| POST | `/contact` | public |
| GET | `/contact` | admin |
| PATCH | `/contact/{id}/read` | admin |
| DELETE | `/contact/{id}` | admin |

`{section}` is one of `experiences`, `education`, `skills`, `projects`, `certifications`.

## Tests

```bash
docker compose run --rm api pytest
```

## Changing the database

Edit `app/models.py`, then:

```bash
docker compose run --rm api alembic revision --autogenerate -m "describe the change"
docker compose run --rm api alembic upgrade head
```

## Deploying

```bash
docker compose -f docker-compose.yml up -d --build
```

Naming the file skips the development override (auto-reload, exposed database port).

Before going live:

- Use new values for `POSTGRES_PASSWORD` and `ADMIN_API_KEY`.
- Set `CORS_ORIGINS` to the real frontend domain.
- Put HTTPS in front of the API (reverse proxy or your host's TLS).
- `POST /api/v1/contact` accepts 3 messages an hour per email address and 20 in total.
- Back up the `pgdata` volume, or use a managed database.

On a platform that runs the `Dockerfile` directly, set `DATABASE_URL`,
`ADMIN_API_KEY` and `CORS_ORIGINS`. Migrations run on startup.

### Vercel

Create two projects from this repository.

| Project | Root Directory | Environment variables |
|---|---|---|
| API | repository root | `DATABASE_URL` (Neon pooled string), `ADMIN_API_KEY`, `CORS_ORIGINS` |
| Website | `frontend` | `VITE_API_URL` (the API project's address) |

`CORS_ORIGINS` is a comma-separated list that includes the website's address, for example
`http://localhost:5173,https://your-site.vercel.app`. Redeploy after changing a variable.

Vercel does not run migrations. After changing the models, run `alembic upgrade head`
with `DATABASE_URL` set to the Neon database.

## Frontend (React + Vite)

With the API running:

```bash
cd frontend
npm install     # first time only
npm run dev     # http://localhost:5173
```

The dev server forwards `/api` to the API on `API_PORT`. For production, run
`npm run build` and host `frontend/dist`. If the API is on another domain, set
`VITE_API_URL` before building and add the frontend's domain to `CORS_ORIGINS`.

Colours and fonts are at the top of `frontend/src/styles.css`.
