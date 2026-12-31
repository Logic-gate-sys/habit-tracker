FROM node:24-bookworm-slim AS build
WORKDIR /app

COPY rest_api/package*.json ./
RUN npm ci

COPY rest_api/ ./
RUN DATABASE_URL=postgresql://build:build@localhost:5432/habit_tracker JWT_SECRET=build-only-secret-value-at-least-32-characters npx prisma generate
RUN npm prune --omit=dev

FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app

RUN groupadd --system app && useradd --system --gid app app
COPY --from=build --chown=app:app /app ./

USER app
EXPOSE 3000

CMD ["npm", "run", "start"]