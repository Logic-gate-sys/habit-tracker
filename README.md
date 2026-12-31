# Habit Tracker

A multi-user habit tracking API built with **TypeScript, Express 5, PostgreSQL, and Prisma**.

The project is intentionally structured as a modular monolith: one deployable API with clear boundaries between routes, validation, authentication, business logic, and persistence.

## Repository

- `rest_api/` — REST API, Prisma schema, and focused integration tests.
- `Dockerfile` — container image for the API.

## Core capabilities

- Account signup and login with bcrypt password hashing and signed JWTs.
- User-owned habits and tags.
- Paginated habit and tag listing.
- Runtime request validation with Zod.
- PostgreSQL persistence through Prisma.

## Quick start

Requirements: Node.js 24+, PostgreSQL, and npm.

```bash
cd rest_api
cp .env.example .env
npm ci
npm run db:generate
npm run db:migrate
npm run dev
```

Set a real PostgreSQL `DATABASE_URL` and a random `JWT_SECRET` of at least 32 characters in `rest_api/.env`. Never commit real secrets.

The API listens on the configured `HOST` and `PORT` (defaults to `0.0.0.0:3000`).

## API routes

| Method | Route | Authentication |
| --- | --- | --- |
| GET | `/health` | No |
| POST | `/api/auth/signup` | No |
| POST | `/api/auth/login` | No |
| GET, POST | `/api/habits` | Bearer token |
| PATCH, DELETE | `/api/habits/:id` | Bearer token |
| GET, POST | `/api/tags` | Bearer token |
| PATCH, DELETE | `/api/tags/:id` | Bearer token |

Protected routes require `Authorization: Bearer <token>`.

## Production notes

1. Configure secrets and database credentials through the deployment platform, not the image.
2. Run `npm run db:migrate:deploy` as a deployment/release step before starting new application instances.
3. Build from the repository root with `docker build -t habit-tracker-api .`.
4. Configure `CORS_ORIGIN` with an explicit comma-separated allowlist.
5. Use HTTPS at the ingress/reverse proxy and monitor application and database health.
6. The included in-memory request limiter is per process; use a shared store before running multiple API replicas.

## Development checks

```bash
cd rest_api
npm run typecheck
npm test
```

Integration tests require a dedicated test database. Never point test configuration at production data.