# F1 · Base del proyecto

Brief para Codex. Repo `C:\Users\miran\Proyectos\pulse`, rama `feat/fase-1` (ya creada; solo existen `PLAN.md` y `docs/`). Lee `PLAN.md` entero antes de empezar: arquitectura y decisiones son ley.

Reglas: no escribas en `.git` (ni commits ni `git add`). UTF-8 sin BOM. pnpm se ejecuta como `corepack pnpm <cmd>` (no hay `pnpm` en PATH). No borres `PLAN.md` ni `docs/`. Sin secretos en el repo. Usa solo las dependencias listadas aquí; cualquier otra, pregúntala en el informe en vez de instalarla. Al terminar deben pasar `lint`, `typecheck`, `test` y `build`.

## 1. Scaffold
- Next.js 16.4.x (App Router, `src/`, alias `@/*`), React 19.3, TypeScript 5 `strict` (+ `noUncheckedIndexedAccess`), Tailwind 4, ESLint 9 (config de Next). Créalo dentro del directorio existente sin borrar lo que hay (scaffold en una carpeta temporal y mueve los archivos si `create-next-app` se niega por el directorio no vacío).
- `package.json`: `"packageManager"` fijado a la versión de pnpm instalada; scripts `dev`, `build`, `start`, `lint`, `typecheck` (`next typegen && tsc --noEmit`), `test` (`vitest run`), `test:watch`, `worker` (placeholder que se llenará en F3: `tsx src/worker/index.ts`).
- `.nvmrc` con la versión mayor de Node instalada (24).
- Elimina del scaffold los SVG de ejemplo y el contenido demo de `page.tsx`.

## 2. Dependencias de esta fase
- `zod` (4.x), `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority` (lo que pida shadcn).
- shadcn/ui inicializado (Tailwind 4, `src/components/ui`, estilo por defecto, base neutral). Añade solo `button`, `card`, `badge`, `tooltip`, `skeleton`, `separator`. No personalices la paleta todavía: la dirección visual se decide en la siguiente sesión con Impeccable.
- Dev: `vitest` (5.x), `tsx`, `@vitest/coverage-v8` no.
- Consulta la documentación actual de shadcn para Tailwind 4 / Next 16 antes de ejecutar su CLI.

## 3. Estructura (carpetas con un archivo real cada una, sin barrels ni carpetas vacías)
```
src/
  app/layout.tsx, app/page.tsx         página mínima: "Pulse — Know before it breaks." + texto "En construcción" (provisional, sin estilos de marca)
  app/api/health/route.ts              GET → 200 { status: "ok", time: ISO UTC }
  env.ts                               validación de env con Zod (patrón abajo)
  server/log.ts                        logger JSON: log.info/warn/error(msg, fields); redacta claves password|token|secret|cookie|authorization (case-insensitive, recursivo); salida a stdout en una línea
  server/http/response.ts              helpers ok(data, init?) / fail(status, code, message, details?) → { data } | { error: { code, message, details? } }
  worker/index.ts                      proceso placeholder: log "worker started", maneja SIGINT/SIGTERM con cierre ordenado y sale con 0
```
### `src/env.ts`
Patrón (adaptado de otro proyecto de Miranda): `import "server-only"`; `serverEnvSchema` con Zod: `DATABASE_URL` (url), `REDIS_URL` (url), `AUTH_SECRET` (min 32), `APP_URL` (url, default `http://localhost:3000`), `WORKER_CONCURRENCY` (coerce int 1–50, default 10), `RETENTION_DAYS` (coerce int 7–365, default 90), `MAIL_DRIVER` (`"none" | "resend"`, default `"none"`), `RESEND_API_KEY` opcional y obligatoria si `MAIL_DRIVER=resend` (superRefine). Exporta `getEnv()` que parsea una vez y lanza un error legible con las claves que fallan (sin imprimir valores). El worker no puede importar `server-only`: separa el schema en `src/env.schema.ts` (sin server-only) y que `env.ts` lo reexporte con el guard.
- `.env.example` con todas las claves y valores de desarrollo no secretos (`AUTH_SECRET=change-me-...` claramente falso). `.gitignore` incluye `.env*` salvo `.env.example`.

## 4. Docker (desarrollo)
- `docker-compose.yml` con `postgres` (17-alpine) y `redis` (7-alpine): volúmenes nombrados, healthchecks (`pg_isready`, `redis-cli ping`), puertos 5432 y 6379 solo en `127.0.0.1`, credenciales de desarrollo tomadas de variables con default (`POSTGRES_USER=pulse`, etc.). App y worker entran al compose en F7 (deja un comentario `# app y worker: fase 7`).
- `.dockerignore` básico.

## 5. Tests (Vitest)
- `vitest.config.ts` (environment node, alias `@`).
- Tests: `src/server/log.test.ts` (redacción anidada y case-insensitive, una línea JSON), `src/env.schema.test.ts` (válido, inválido sin filtrar valores, `resend` sin clave falla), `src/server/http/response.test.ts`.

## 6. CI esqueleto
`.github/workflows/ci.yml`: en `push` a `main` y `pull_request`; `concurrency` con cancel-in-progress; job `check`: checkout, setup pnpm (versión de `packageManager`), setup-node con `.nvmrc` y caché pnpm, `pnpm install --frozen-lockfile`, `lint`, `typecheck`, `test`, `build` (con env de build mínima falsa, sin secretos reales). Los jobs de integración, E2E y Docker llegan en F7.

## 7. Documentos del repo
- `AGENTS.md` (y `CLAUDE.md` con `@AGENTS.md`): resumen del proyecto en 5 líneas, flujo (Claude decide y escribe briefs en `docs/tasks/`, Codex implementa y deja lint/typecheck/test/build en verde, Codex no escribe en `.git`), reglas: PLAN.md manda; sin dependencias nuevas sin aprobación; sin datos inventados; demo siempre rotulada; sin secretos; Server Components por defecto. Deja que `next dev` añada su bloque si lo hace.
- `README.md` inicial en inglés: qué es Pulse (2 líneas), estado "Phase 1 of 8", requisitos (Node 24, pnpm vía corepack, Docker), arranque (`docker compose up -d`, `cp .env.example .env`, `corepack pnpm dev`), scripts. El README completo llega en F8.

## Entrega
Lista de archivos creados, versiones exactas instaladas (next, react, typescript, tailwindcss, zod, vitest, tsx, shadcn), salida resumida de `lint`, `typecheck`, `test` (n.º de tests) y `build`, y si `docker compose config` valida (no hace falta levantarlo si Docker no está en marcha; dilo).
