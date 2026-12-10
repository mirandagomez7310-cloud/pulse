# Pulse

Pulse is an API monitoring app for tracking uptime and latency.
It is designed to surface failures and track incidents from detection to recovery.

**Phase 2 of 8**

## Requirements

- Node.js 24
- pnpm via Corepack
- Docker with Compose

## Getting started

```sh
corepack pnpm install
docker compose up -d
cp .env.example .env
corepack pnpm db:generate
corepack pnpm db:deploy
corepack pnpm dev
```

Open http://localhost:3000/register to create an account. The health check is at `/api/health`.

Set `AUTH_SECRET` to a locally generated secret and `AUTH_URL` to the public origin of the app. Credentials sign-in uses JWT sessions in Auth.js. The session and account tables are available for future OAuth providers. A reverse proxy must overwrite the client IP in `X-Forwarded-For` for login rate limiting.

Integration tests create and migrate the `pulse_test` database using `DATABASE_URL_TEST`. Start Postgres and Redis before running them.

## Scripts

Run each script with `corepack pnpm <script>`.

| Script | Purpose |
| --- | --- |
| `dev` | Start the development server |
| `build` | Build the app for production |
| `start` | Start the production server |
| `lint` | Run ESLint |
| `typecheck` | Generate Next.js types and run TypeScript checks |
| `test` | Run the unit tests once |
| `test:integration` | Test auth and monitor routes against Postgres and Redis |
| `db:generate` | Generate the Prisma client |
| `db:migrate` | Create and apply migrations during development |
| `db:deploy` | Apply existing migrations |
| `db:studio` | Inspect the development database |
| `test:watch` | Watch and rerun unit tests |
| `worker` | Start the worker placeholder |
