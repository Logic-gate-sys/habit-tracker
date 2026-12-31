# Habit Tracker API

Express 5 + TypeScript REST API backed by PostgreSQL and Drizzle ORM.

## Development

Use Node.js 22.12+ and PostgreSQL.

```bash
cp .env.example .env
# Set DATABASE_URL and a JWT_SECRET of at least 32 characters
npm install
npm run db:migrate
npm run dev
```

The API listens on `http://localhost:3000` by default.

## API reference

- Interactive Swagger UI: [http://localhost:3000/docs](http://localhost:3000/docs)
- OpenAPI 3.1 YAML: [http://localhost:3000/openapi.yaml](http://localhost:3000/openapi.yaml)
- Contract source: `docs/openapi.yaml`

The application serves this YAML contract directly. Keep it aligned with Zod request validation and response payloads.

## Routes

| Method | Path | Access |
| --- | --- | --- |
| GET | `/health` | Public liveness |
| GET | `/ready` | Public database readiness |
| POST | `/api/auth/signup` | Public, rate limited |
| POST | `/api/auth/login` | Public, rate limited |
| GET, POST | `/api/tags` | JWT bearer |
| PATCH, DELETE | `/api/tags/:id` | JWT bearer |
| GET, POST | `/api/habits` | JWT bearer |
| PATCH, DELETE | `/api/habits/:id` | JWT bearer |

Protected routes require `Authorization: Bearer <token>`. List endpoints accept `page` and `limit` (maximum 100).

## Database and migrations

- Drizzle schema: `src/db/schema.ts`
- Generate a migration: `npm run db:generate`
- Apply migrations: `npm run db:migrate`
- Development-only schema push: `npm run db:push`

The initial Drizzle migration is an idempotent baseline: it creates missing schema objects and leaves existing tables and rows intact. It also tolerates the existing Prisma-created types, indexes, and foreign-key constraints. It does not drop or rewrite existing data. Back up production data before changing migration ownership; apply migrations as a deliberate release step, not at API startup.

The previous Prisma schema and generated client are no longer used by the application. The historical Prisma SQL migration is retained under `prisma/migrations` as migration provenance; it is not run by the Drizzle CLI.

## Tests

Integration tests require a dedicated database whose name ends in `_test` and `APP_STAGE=test`. The CI workflow applies Drizzle migrations before running the test suite. Never point test configuration at a development or production database.

## Production

Build from the repository root with `docker build -t habit-tracker-api .`. Run `npm run db:migrate` as a separate deployment step before starting the new application version. Authentication throttling is process-local; use a shared store before scaling to multiple API replicas.
