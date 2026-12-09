# Pulse

Pulse is an API monitoring app for tracking uptime and latency.
It is designed to surface failures and track incidents from detection to recovery.

**Phase 1 of 8**

## Requirements

- Node.js 24
- pnpm via Corepack
- Docker with Compose

## Getting started

```sh
corepack pnpm install
docker compose up -d
cp .env.example .env
corepack pnpm dev
```

Open http://localhost:3000. The health check is at `/api/health`.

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
| `test:watch` | Watch and rerun unit tests |
| `worker` | Start the worker placeholder |
