# Habit Tracker API

A multi-user REST API for organizing habits, grouping them with tags, and managing personal habit data. The service is built with **TypeScript, Express 5, PostgreSQL, and Drizzle ORM**.

The project uses a **modular monolith** architecture: one deployable API with explicit boundaries for routing, validation, authentication, business logic, and database access.

## Contents

- [Features](#features)
- [Technology](#technology)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Environment configuration](#environment-configuration)
- [Running the API](#running-the-api)
- [API documentation](#api-documentation)
- [API overview](#api-overview)
- [Authentication](#authentication)
- [Pagination](#pagination)
- [Data model](#data-model)
- [Database and migrations](#database-and-migrations)
- [Testing and quality checks](#testing-and-quality-checks)
- [Docker](#docker)
- [Deployment and operations](#deployment-and-operations)
- [Security notes](#security-notes)
- [Project structure](#project-structure)

## Features

- Account registration and login.
- Password hashing with bcrypt.
- JWT bearer-token authentication for protected resources.
- User-owned habits and tags.
- Create, list, update, and delete operations for habits and tags.
- Request-body, path-parameter, and query validation with Zod.
- PostgreSQL persistence through Drizzle ORM.
- Paginated list endpoints.
- Authentication rate limiting.
- Liveness and database-readiness endpoints.
- Interactive Swagger UI and an OpenAPI 3.1 specification.
- Graceful HTTP-server and PostgreSQL-pool shutdown.
- Docker image and GitHub Actions CI workflow.

## Technology

| Area | Technology |
| --- | --- |
| Language | TypeScript |
| Runtime | Node.js |
| HTTP framework | Express 5 |
| Database | PostgreSQL |
| ORM and migrations | Drizzle ORM / Drizzle Kit |
| Validation | Zod |
| Authentication | JWT using jose |
| Password hashing | bcrypt |
| API documentation | OpenAPI 3.1, Swagger UI |
| Security middleware | Helmet, CORS |
| Tests | Vitest, Supertest |
| Containerization | Docker |
| CI | GitHub Actions |

## Architecture

The API is organized around feature boundaries:

1. **Routes** define HTTP methods, paths, and middleware order.
2. **Validation middleware and Zod schemas** validate incoming bodies, parameters, and query strings.
3. **Authentication middleware** verifies bearer tokens and establishes the authenticated user context.
4. **Controllers** implement request handling and coordinate application operations.
5. **Database modules** expose the Drizzle connection and schema.
6. **Utilities** contain shared authentication-related functions such as password hashing and JWT handling.
7. **Error middleware** translates known failures into consistent HTTP responses.

The API is intentionally deployed as one service. This keeps local development and deployment straightforward while retaining boundaries that can be maintained as the application grows.

## Getting started

### Prerequisites

- Node.js 24 (the version used by CI and the Docker image).
- npm.
- PostgreSQL 16 or a compatible supported PostgreSQL server.
- Git.

### 1. Clone the repository

```bash
git clone https://github.com/Logic-gate-sys/habit-tracker.git
cd habit-tracker
```

### 2. Install dependencies

```bash
cd rest_api
npm install
```

### 3. Configure the environment

Create a local environment file:

```bash
cp .env.example .env
```

Edit `.env` and provide a working PostgreSQL connection string and a unique JWT secret. See [Environment configuration](#environment-configuration).

### 4. Create the database

Create an empty PostgreSQL database named `habit_tracker` (or use another database name and update `DATABASE_URL`).

For example, from a PostgreSQL shell:

```sql
CREATE DATABASE habit_tracker;
```

### 5. Apply migrations

```bash
npm run db:migrate
```

### 6. Start the development server

```bash
npm run dev
```

The API is available at:

```text
http://localhost:3000
```

The development command uses Node's watch mode to restart the process when source files change.

## Environment configuration

The API reads its configuration from environment variables. The template is [rest_api/.env.example](rest_api/.env.example).

| Variable | Purpose | Example / default |
| --- | --- | --- |
| `APP_STAGE` | Application stage used by runtime/test configuration | `dev` |
| `NODE_ENV` | Node environment | `development` |
| `HOST` | Interface to bind the HTTP server to | `0.0.0.0` |
| `PORT` | HTTP port | `3000` |
| `DATABASE_URL` | PostgreSQL connection URL | `postgresql://user:password@localhost:5432/habit_tracker` |
| `DATABASE_POOL_MAX` | Maximum PostgreSQL pool size | `10` |
| `JWT_SECRET` | Secret used to sign and verify JWTs | Set a private random value of at least 32 characters |
| `JWT_EXPIRES_IN` | JWT lifetime | `7d` |
| `BCRYPT_ROUNDS` | bcrypt work factor | `12` |
| `CORS_ORIGIN` | Comma-separated exact allowed browser origins | `http://localhost:5173` |
| `LOG_LEVEL` | Configured logging level | `debug` |

**Important:** Never commit a real `.env` file, database password, or JWT secret. In production, configure secrets through your hosting platform's environment or secret-management facility.

For multiple frontend origins, provide a comma-separated allowlist, for example:

```env
CORS_ORIGIN=https://app.example.com,https://admin.example.com
```

Do not use a wildcard origin for an authenticated production application.

## Running the API

From the `rest_api/` directory:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API in Node watch mode |
| `npm start` | Start the API |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:coverage` | Run tests with coverage |
| `npm run db:generate` | Generate a Drizzle migration from schema changes |
| `npm run db:migrate` | Apply pending Drizzle migrations |
| `npm run db:migrate:deploy` | Deployment alias for applying Drizzle migrations |
| `npm run db:push` | Push schema changes directly (development only) |

## API documentation

The API serves its OpenAPI contract and an interactive Swagger UI from the running server.

When running locally:

- **Interactive API reference:** [http://localhost:3000/docs](http://localhost:3000/docs)
- **Raw OpenAPI YAML:** [http://localhost:3000/openapi.yaml](http://localhost:3000/openapi.yaml)
- **Specification source:** [rest_api/docs/openapi.yaml](rest_api/docs/openapi.yaml)

Use Swagger UI to inspect endpoint descriptions, request schemas, response codes, and authorize protected requests with a bearer token.

The `/docs` and `/openapi.yaml` routes are served by the API process. They are not standalone GitHub Pages sites; replace `localhost:3000` with the base URL of your deployed API when it is running in a hosted environment.

When changing an endpoint, update the OpenAPI specification alongside the implementation. Keep the contract aligned with the Zod schemas and actual response payloads.

## API overview

All paths below are relative to the API base URL.

### System

| Method | Endpoint | Authentication | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | Liveness check |
| GET | `/ready` | Public | Database readiness check |

### Authentication

| Method | Endpoint | Authentication | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | Public | Register an account |
| POST | `/api/auth/login` | Public | Authenticate an account |

### Tags

| Method | Endpoint | Authentication | Purpose |
| --- | --- | --- | --- |
| GET | `/api/tags` | Bearer token | List the current user's tags |
| POST | `/api/tags` | Bearer token | Create a tag |
| PATCH | `/api/tags/:id` | Bearer token | Update an owned tag |
| DELETE | `/api/tags/:id` | Bearer token | Delete an owned tag when it is not in use |

### Habits

| Method | Endpoint | Authentication | Purpose |
| --- | --- | --- | --- |
| GET | `/api/habits` | Bearer token | List the current user's habits |
| POST | `/api/habits` | Bearer token | Create a habit |
| PATCH | `/api/habits/:id` | Bearer token | Update an owned habit |
| DELETE | `/api/habits/:id` | Bearer token | Delete an owned habit |

### Example requests

Register an account:

```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "person@example.com",
    "userName": "habit-builder",
    "password": "use-a-long-unique-password"
  }'
```

Log in:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "person@example.com",
    "password": "use-a-long-unique-password"
  }'
```

The authentication response includes a JWT. Use the returned token for protected requests:

```bash
curl http://localhost:3000/api/tags \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Create a tag:

```bash
curl -X POST http://localhost:3000/api/tags \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Wellbeing",
    "color": "#4F46E5"
  }'
```

Create a habit using the ID of a tag owned by the authenticated user:

```bash
curl -X POST http://localhost:3000/api/habits \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "tagId": "YOUR_TAG_UUID",
    "title": "Read",
    "description": "Read a book",
    "frequency": "DAILY",
    "targetValue": 20,
    "unit": "minutes"
  }'
```

The examples use placeholder credentials and IDs. Replace them with values from your local environment and actual API responses.

### Request conventions

- Send JSON request bodies with `Content-Type: application/json`.
- Protected routes require `Authorization: Bearer <token>`.
- Resource IDs are UUIDs.
- Habit frequencies are `DAILY`, `WEEKLY`, `MONTHLY`, or `OTHER`. The API normalizes frequency strings to uppercase.
- Tag colors must be hexadecimal color strings.
- Habit creation requires a positive `targetValue`, a valid `tagId`, and a unit.
- The legacy habit field `uint` is accepted as an alias for `unit`; new clients should use `unit`.

## Authentication

1. Register using `POST /api/auth/signup`.
2. Log in using `POST /api/auth/login`.
3. Read the JWT from the successful authentication response.
4. Send it as a bearer token on protected routes.

Passwords are hashed with bcrypt before persistence. The API does not require a session cookie; clients should handle token storage carefully and avoid exposing tokens in logs, URLs, or source control.

Authentication endpoints are rate-limited to **20 requests per 15-minute window per client IP** by the current in-process limiter. This limiter is process-local; see [Deployment and operations](#deployment-and-operations) before scaling horizontally.

## Pagination

The habit and tag list endpoints accept:

| Query parameter | Meaning | Default | Constraints |
| --- | --- | --- | --- |
| `page` | Page number | `1` | Integer, at least 1 |
| `limit` | Number of items per page | `12` | Integer, 1–100 |

Example:

```text
GET /api/habits?page=2&limit=20
```

List responses include pagination metadata such as the total item count, requested page, page size, page count, and a `data` array.

## Data model

The current Drizzle schema defines four principal tables:

- **User** — account identity, email, password hash, profile names, optional time-zone value, and creation timestamp.
- **Tag** — a user-owned label with a name and color. Tag names are unique per user.
- **Habit** — a user-owned habit associated with a tag. It stores the title, optional description, frequency, target value, unit, and progress/status fields.
- **Logs** — records associated with a habit, including a value, optional note, and timestamps.

Important relationships and constraints:

- A user can own multiple tags and habits.
- Tags belong to a user.
- Habits reference both their owner and a tag.
- Deleting a user cascades to their tags and habits.
- Deleting a tag that is still referenced by a habit is restricted by the API's resource checks; delete or reassign associated habits first.
- Logs are associated with habits and cascade when their parent habit is deleted.

The schema also defines the `FREQUENCY` and `BADGE` PostgreSQL enums. Habit frequency values are `DAILY`, `WEEKLY`, `MONTHLY`, and `OTHER`; badge values are `JEDI`, `MASTERY`, `COLONEL`, `JUNIOR`, and `AMATEUR`.

## Database and migrations

Drizzle is the active ORM and migration system.

- Schema definition: `rest_api/src/db/schema.ts`
- Database connection and pool: `rest_api/src/db/index.ts`
- Drizzle configuration: `rest_api/drizzle.config.ts`
- Migration files: `rest_api/drizzle/`

### Typical schema-change workflow

1. Update the Drizzle schema.
2. Generate a migration:

   ```bash
   cd rest_api
   npm run db:generate
   ```

3. Review the generated SQL carefully.
4. Apply it to a local development database:

   ```bash
   npm run db:migrate
   ```

5. Update tests and the OpenAPI contract if the API behavior changed.

Use `db:push` only for disposable development databases where migration history is not required. Do not use it as a production deployment strategy.

The initial Drizzle migration is a compatibility baseline designed to create missing schema objects while preserving existing tables and rows, including installations that already contain the earlier Prisma-created schema. The historical Prisma SQL migration remains in the repository as provenance; it is not the active migration workflow. Back up existing data and validate migration behavior against a database copy before changing migration ownership in a production environment.

## Testing and quality checks

The test suite uses Vitest and Supertest. Integration tests exercise the API against PostgreSQL.

Create a dedicated test database and configure the test environment using [rest_api/.env.test.example](rest_api/.env.test.example). The test setup requires:

- `APP_STAGE=test`
- A `DATABASE_URL` pointing to a dedicated database whose name ends in `_test`
- A test-only JWT secret

Run the checks from `rest_api/`:

```bash
npm run typecheck
npm test
```

For coverage:

```bash
npm run test:coverage
```

**Never point the test configuration at a production database or a database containing data you need to preserve.** Test setup may create and clean up test data.

GitHub Actions runs the API checks against a PostgreSQL service and builds the Docker image for changes affecting the API, Dockerfile, or workflow.

## Docker

Build the image from the repository root:

```bash
docker build -t habit-tracker-api .
```

Run it:

```bash
docker run --rm \
  -p 3000:3000 \
  -e DATABASE_URL="postgresql://user:password@host.docker.internal:5432/habit_tracker" \
  -e JWT_SECRET="replace-with-a-private-secret-of-at-least-32-characters" \
  -e CORS_ORIGIN="https://app.example.com" \
  habit-tracker-api
```

Provide all required environment variables for your deployment. The example database hostname is intended for a local Docker Desktop setup; use the appropriate database hostname for your container network or hosting provider.

The Dockerfile uses a multi-stage build, runs the production container as a non-root user, and exposes port 3000. Database migrations are a separate release operation and are not automatically run when the container starts.

## Deployment and operations

A production release should follow this sequence:

1. Provision PostgreSQL and configure a secure connection.
2. Configure environment variables and secrets in the deployment platform.
3. Build and publish the Docker image.
4. Back up the database and review pending migrations.
5. Run `npm run db:migrate:deploy` as a release step against the target database.
6. Start the new API instance.
7. Verify `/health` and `/ready`.
8. Check the deployed `/docs` and `/openapi.yaml` endpoints.

### Health endpoints

- `GET /health` is a liveness probe. It confirms that the HTTP process is responding.
- `GET /ready` checks PostgreSQL connectivity. It returns HTTP 200 when the database is reachable and HTTP 503 when it is unavailable.

Use HTTPS at the public ingress or reverse proxy. Configure explicit CORS origins, monitor application and database logs, and set resource limits appropriate to the deployment.

### Scaling

The current authentication rate limiter stores counters in process memory. With multiple API replicas, each process has an independent counter. Before horizontal scaling, move rate-limit state to a shared store and configure trusted proxy handling correctly for the deployment topology.

## Security notes

- Use a unique, high-entropy JWT secret in every environment.
- Keep database credentials and secrets out of source control.
- Use HTTPS in production.
- Keep CORS origins restricted to trusted frontend origins.
- Do not log passwords, bearer tokens, or other credentials.
- Keep dependencies and the Node.js runtime updated.
- Run migrations as a reviewed deployment step and maintain database backups.
- Use a dedicated test database.
- Review rate limiting and proxy configuration before running multiple replicas.

## Project structure

```text
habit-tracker/
├── .github/
│   └── workflows/
│       └── ci.yml
├── Dockerfile
├── README.md
└── rest_api/
    ├── docs/
    │   └── openapi.yaml
    ├── drizzle/
    │   ├── meta/
    │   └── *.sql
    ├── prisma/
    │   └── migrations/       # Historical migration provenance
    ├── src/
    │   ├── controllers/
    │   ├── db/
    │   ├── middlewares/
    │   ├── routes/
    │   ├── schemas/
    │   ├── types/
    │   ├── utils/
    │   ├── index.ts          # Process entry point
    │   └── server.ts         # Express app configuration
    ├── tests/
    ├── .env.example
    ├── .env.test.example
    ├── drizzle.config.ts
    ├── package.json
    └── vitest.config.ts
```

## Contributing

Contributions should preserve the existing module boundaries and keep the API contract accurate.

For a behavior change:

1. Make the implementation change in the appropriate feature module.
2. Add or update focused tests.
3. Update `rest_api/docs/openapi.yaml` when the public API contract changes.
4. Run type-checking and the relevant tests.
5. Review migration SQL before committing database changes.

## License

No license is currently specified in this repository. Unless a license is added, the project should not be assumed to grant general permission to reuse, modify, or redistribute its code.
