# Habit Tracker API

TypeScript REST API built with Express 5, PostgreSQL, and Prisma.

## Local development

Use Node.js 24+ and a dedicated PostgreSQL database.

```bash
cp .env.example .env
# Set DATABASE_URL and JWT_SECRET in .env
npm ci
npm run db:generate
npm run db:migrate
npm run dev
```

The API defaults to `http://localhost:3000`. Configure allowed browser origins with the comma-separated `CORS_ORIGIN` setting.

## Routes

| Method | Path | Access |
| --- | --- | --- |
| GET | `/health` | Public liveness |
| GET | `/ready` | Public database readiness |
| POST | `/api/auth/signup` | Public |
| POST | `/api/auth/login` | Public, rate limited |
| GET, POST | `/api/tags` | Bearer token |
| PATCH, DELETE | `/api/tags/:id` | Bearer token |
| GET, POST | `/api/habits` | Bearer token |
| PATCH, DELETE | `/api/habits/:id` | Bearer token |

Send protected requests with `Authorization: Bearer <token>`.

List endpoints accept `page` and `limit` query parameters. The maximum page size is 100.

## Environment

See `.env.example`. Required values are `DATABASE_URL` and `JWT_SECRET`; the latter must contain at least 32 characters. Keep real environment files and secrets out of version control.

## Database workflow

- Local schema changes: `npm run db:migrate`
- Production/release migration: `npm run db:migrate:deploy`
- Regenerate client after schema changes: `npm run db:generate`

Do not use `prisma db push --force-reset` against any shared or production database.

## Tests

Integration tests reset their database. They refuse to run unless `APP_STAGE=test` and the database name ends with `_test`.

```bash
APP_STAGE=test NODE_ENV=test DATABASE_URL=postgresql://postgres:postgres@localhost:5432/habit_tracker_test JWT_SECRET=replace-with-a-random-secret-at-least-32-characters npm test
```

## Deployment

Build the image from the repository root:

```bash
docker build -t habit-tracker-api .
```

Run `npm run db:migrate:deploy` as a separate release step before starting the container. Supply runtime secrets and configuration through the deployment platform. The built-in authentication limiter is per-process; use a shared store such as Redis when running multiple replicas.