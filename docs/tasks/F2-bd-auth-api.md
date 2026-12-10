# F2 · Base de datos, auth y API v1 de monitores

Brief para Codex. Repo `C:\Users\miran\Proyectos\pulse`, rama `feat/fase-2` (ya creada desde `main`). Lee `PLAN.md`, `AGENTS.md`, `DESIGN.md` y este brief antes de empezar. PLAN manda en arquitectura.

Reglas: no escribas en `.git`. UTF-8 sin BOM. pnpm como `corepack pnpm <cmd>`. Sin secretos en el repo. Solo las dependencias listadas aquí; otra cualquiera, pregúntala en el informe. Docker Desktop está en marcha (`docker compose up -d` levanta Postgres y Redis). Al terminar deben pasar `lint`, `typecheck`, `test`, `test:integration` y `build`.

APIs verificadas en la documentación oficial (dic 2026); no uses patrones de versiones anteriores:
- **Prisma 7.10.x**: generator `prisma-client` con `output` obligatorio; `prisma.config.ts` en la raíz; **no carga `.env` solo**; cliente con driver adapter `@prisma/adapter-pg`; `migrate dev` ya no ejecuta `generate` ni el seed.
- **Next 16**: `middleware.ts` ahora es `src/proxy.ts` con export `proxy` (corre en Node).
- **Auth.js v5** (`next-auth@5.0.0-beta.32`, fijada exacta): `NextAuth({...})` exporta `handlers, auth, signIn, signOut`; ruta `app/api/auth/[...nextauth]/route.ts`; Credentials con `authorize(credentials)` que devuelve usuario o `null`; `session: { strategy: "jwt" }`; tipos por module augmentation (`user: { id: string } & DefaultSession["user"]`).

## 1. Dependencias
- `prisma` (dev) y `@prisma/client` 7.10.x, `@prisma/adapter-pg` 7.10.x.
- `next-auth@5.0.0-beta.32` (exacta, sin `^`).
- `argon2` (hash de contraseñas, argon2id con parámetros por defecto de la librería).
- `ioredis` 6.x.
- **No** añadas `@auth/prisma-adapter` ni `dotenv`: la sesión es JWT (las tablas de Auth.js quedan en el esquema para OAuth futuro, PLAN) y el `.env` se carga con `process.loadEnvFile` de Node 24.

## 2. Prisma
- `prisma/schema.prisma`, generator `prisma-client` con `output = "../src/server/db/generated"` (añádelo a `.gitignore` y a los ignores de ESLint). Todas las fechas `DateTime @db.Timestamptz(3)` (UTC). IDs `String @id @default(cuid())`.
- `prisma.config.ts`: `schema`, `migrations.path = "prisma/migrations"`, `datasource.url = process.env.DATABASE_URL ?? ""` (no `env()`, que lanza y rompería `prisma generate` en CI). Arriba: si existe `.env`, `process.loadEnvFile(".env")`; si no existe, sigue (CI inyecta las variables). Comenta el porqué en una línea.
- Modelos (relaciones con FK e `onDelete` explícito; índices indicados):
  - `User`: email único (guardado en minúsculas), `name?`, `passwordHash?`, `isDemo Boolean @default(false)`, `createdAt`, `updatedAt`; relaciones a monitores, notificaciones, cuentas, sesiones.
  - `Account`, `Session`, `VerificationToken`: forma estándar de Auth.js para Prisma (cascade al borrar el usuario).
  - `Monitor`: `userId` (cascade), `name` (1–80), `url`, `method` enum `GET | HEAD | POST`, `intervalSec` (30–3600), `timeoutMs` (1000–30000, def. 10000), `expectedStatus` (100–599, def. 200), `latencyThresholdMs` (def. 1000), `paused Boolean @default(false)`, `status` enum `PENDING | UP | DEGRADED | DOWN` (def. `PENDING`), `lastCheckedAt?`, `createdAt`, `updatedAt`. Índice `(userId, createdAt)`.
  - `CheckResult`: `monitorId` (cascade), `checkedAt`, `outcome` enum `SUCCESS | DEGRADED | UNEXPECTED_STATUS | TIMEOUT | DNS | CONNECTION | TLS | BLOCKED`, `statusCode Int?`, `latencyMs Int?`, `error String?` (≤500), `synthetic Boolean @default(false)`. Índice `(monitorId, checkedAt)`.
  - `Incident`: `monitorId` (cascade), `status` enum `OPEN | INVESTIGATING | RESOLVED`, `cause String`, `openedAt`, `resolvedAt?`. Índice `(monitorId, openedAt)`.
  - `IncidentEvent`: `incidentId` (cascade), `type` enum `OPENED | STATUS_CHANGED | NOTE | RESOLVED`, `message`, `createdAt`.
  - `Notification`: `userId` (cascade), `incidentId?` (set null), `type`, `message`, `readAt?`, `createdAt`. Índice `(userId, readAt)`.
- Migración inicial con `prisma migrate dev --create-only`, y añade a mano en su `migration.sql` el **índice único parcial** "un incidente abierto por monitor": `CREATE UNIQUE INDEX "Incident_one_open_per_monitor" ON "Incident" ("monitorId") WHERE "status" <> 'RESOLVED';` (comentario: no usamos la Preview `partialIndexes` de Prisma). Luego aplícala.
- `src/server/db/client.ts`: `import "server-only"` no (el worker lo usará en F3); singleton de `PrismaClient` con `PrismaPg({ connectionString })` tomado de `getEnv()`, reutilizado en desarrollo vía `globalThis`.
- Scripts: `db:generate`, `db:migrate` (`prisma migrate dev`), `db:deploy` (`prisma migrate deploy`), `db:studio`.

## 3. Auth
- `src/server/auth/config.ts` (o `src/auth.ts`, elige y sé consistente): Credentials (`email`, `password`), validación con Zod en `authorize`, busca usuario por email en minúsculas, verifica con argon2; mensajes de fallo genéricos (no revelar si el email existe). `session: { strategy: "jwt" }`, `pages: { signIn: "/login" }`. Callbacks: `jwt` guarda `id` e `isDemo` en el token al iniciar sesión; `session` los copia a `session.user`. Module augmentation para `Session.user` (`id`, `isDemo`) y `JWT`.
- `app/api/auth/[...nextauth]/route.ts` con `handlers`.
- `src/proxy.ts`: protege las páginas del grupo `(app)` (redirige a `/login?next=…`); no intercepta `/api/*` (la API responde 401 JSON por su cuenta). Público: `/`, `/login`, `/register`, `/demo`, `/status`, `/api/health`, `/api/auth/*`. El proxy es solo una comprobación optimista: la autorización real va en servidor (abajo).
- Guards en `src/server/auth/guards.ts`: `requireUser()` (sesión o error `UNAUTHORIZED`), `requireWritableUser()` (además rechaza `isDemo` con `FORBIDDEN`), y `requireOwnedMonitor(userId, monitorId)` que filtra por `userId` y lanza `NOT_FOUND` si no es suyo (nunca revela existencia).
- Registro: server action con Zod (email válido, contraseña 12–128, nombre opcional ≤80), email duplicado → error de formulario genérico; tras registrar, inicia sesión y redirige a `/overview`. Login: server action con `signIn("credentials", …)` y redirección a `next` solo si es una ruta interna (`/…`, sin `//`).
- Páginas `/login` y `/register` en el mundo de `DESIGN.md` (rail no; panel centrado tipo pase sobre el tablero, etiquetas condensadas, estados de error y carga, accesibles). Botón de cerrar sesión en el pie del rail.
- Rate limit de login (abajo): 5 intentos / 15 min por IP+email; al exceder, error de formulario claro.

## 4. Redis y rate limit
- `src/server/queue/redis.ts`: conexión `ioredis` singleton desde `REDIS_URL` (`maxRetriesPerRequest: null` para que BullMQ la reutilice en F3).
- `src/server/http/rate-limit.ts`: ventana fija con `INCR` + `EXPIRE` (pipeline/`multi`), devuelve `{ allowed, remaining, resetSec }`. Si Redis no responde: la API **falla cerrada** para escrituras (503) y **abierta** para lecturas; el login falla cerrado. Documenta la elección en un comentario de una línea.

## 5. API v1 de monitores
- Envoltorio `src/server/http/handler.ts` para Route Handlers: genera o propaga `x-correlation-id`, mapea errores de dominio (`UNAUTHORIZED` 401, `FORBIDDEN` 403, `NOT_FOUND` 404, `VALIDATION` 422 con `details` de Zod, `RATE_LIMITED` 429 con `Retry-After`, resto 500 sin filtrar detalles) usando `ok`/`fail` de `response.ts`, y registra con `log`.
- `src/server/monitors/`: `schemas.ts` (Zod: crear, actualizar parcial, query de listado), `repository.ts` (Prisma, siempre con `userId` en el `where`), `service.ts` (reglas). La URL: solo `http:`/`https:`, sin usuario/contraseña, ≤2048; la validación SSRF completa llega en F3 (deja un `TODO(F3)` en un único sitio).
- Rutas en `src/app/api/v1/monitors/`:
  - `GET /api/v1/monitors?q&status&paused&sort=(createdAt|name|status)&order&page&pageSize(≤50)` → `{ data: { items, page, pageSize, total } }`.
  - `POST /api/v1/monitors` → 201.
  - `GET|PATCH|DELETE /api/v1/monitors/[id]` (PATCH admite `paused` para pausar/reactivar). DELETE → 204.
  - Rate limit API: 60 peticiones/min por usuario.
  - Todas: `requireUser`; mutaciones: `requireWritableUser`; ajeno → 404.
- Sin UI de monitores todavía (F4). `/overview` sigue con la fixture demo.

## 6. Logs
- `log.ts`: serializa `Error` (y `cause` anidado) como `{ name, message, stack }` en lugar de `{}`, manteniendo la redacción. Test nuevo.

## 7. Tests
- Unit (`pnpm test`): schemas de monitores (límites, URL con credenciales rechazada, `pageSize` > 50), redirección `next` segura, serialización de `Error`, mapeo de errores del handler.
- Integración (`pnpm test:integration`, config Vitest aparte `vitest.integration.config.ts`, `fileParallelism: false`): contra Postgres y Redis de Docker en una base `pulse_test` (créala si no existe y aplica migraciones con `migrate deploy` en el `globalSetup`; limpia tablas entre tests). Casos: registro + login correcto e incorrecto; CRUD de monitores; usuario B pide monitor de A → 404 en GET/PATCH/DELETE; usuario demo → 403 en POST/PATCH/DELETE y 200 en GET; paginación y filtros; rate limit 429 con `Retry-After`; índice parcial: segundo incidente abierto del mismo monitor falla, y tras resolver el primero sí se puede abrir otro.
- `.env.example`: añade `DATABASE_URL_TEST` (`…/pulse_test`).

## 8. CI
- En el job `check`, tras `install`: `pnpm db:generate` (sin base de datos). El job de integración con servicios Postgres/Redis llega en F7; no lo añadas.

## Entrega
Archivos creados y cambiados, versiones exactas instaladas, salida resumida de `lint`, `typecheck`, `test` (n.º), `test:integration` (n.º) y `build`, y cualquier desviación de este brief con su motivo.
