# Plan · Pulse (monitoreo de APIs) — proyecto nuevo, nivel L

## Contexto
Miranda quiere convertir "Pulse" (hoy un concepto en el Lab de su portafolio) en un producto real que demuestre arquitectura, backend asíncrono, seguridad, testing, Docker y CI/CD ante reclutadores. El brief completo (21 secciones) fija stack, rutas, motor, SSRF, incidentes, API, demo, DevOps, tests, docs y criterios de aceptación. Flujo de trabajo igual que portfolio/DecisionOS: **Claude dirige y escribe un brief por fase en `docs/tasks/`, Codex implementa (plugin codex), Claude revisa, valida y hace commits**. Una fase por sesión. Sin despliegues externos ni gastos (el brief y las reglas lo prohíben sin autorización): todo local con Docker; la estrategia Vercel + Railway/Render queda documentada.

## Ubicación y repo
- `C:\Users\miran\Proyectos\pulse` (nuevo). `git init`, trabajo en ramas `feat/fase-N`, commits por fase con autorización. Crear el repo en GitHub y hacer push: N3, se pide al cerrar la fase 1.
- Reutilizar de DecisionOS (adaptando, sin copiar identidad): validación de env con Zod (`decisionos/src/env.ts`), CSP con nonce (`decisionos/src/lib/csp.ts`, `src/proxy.ts`), forma del CI (`decisionos/.github/workflows/ci.yml`: jobs `check` → `db`/`e2e`).
- Versiones: Next 16.4.x + React 19.3 + Tailwind 4.3 + TS 5 strict (las mismas que DecisionOS/portfolio, ya probadas en esta máquina); Zod 4, Vitest 5, Playwright 1.65. Prisma, Auth.js v5, BullMQ, ioredis, Recharts y shadcn/ui: versión estable actual, consultada en Context7 antes de cada brief que use su API (regla: si npm instala una mayor que la consultada, se vuelve a consultar).

## Arquitectura (monolito modular + worker)
```
src/
  app/                      presentación (App Router) + api/v1/* Route Handlers
  server/
    auth/                   Auth.js config, guards requireUser/requireOwner
    db/                     cliente Prisma (singleton)
    monitors/               servicio + repositorio + schemas Zod
    checks/                 ejecutor HTTP, clasificación de errores, persistencia
    incidents/              máquina de estados, apertura/resolución idempotente
    metrics/                uptime, latencia, agregados por periodo
    alerts/                 notificaciones in-app + proveedor de correo opcional (driver)
    security/ssrf.ts        validación URL + IP + lookup fijado
    queue/                  colas BullMQ, scheduler, rate limit (Redis)
    http/                   respuesta JSON uniforme, errores centralizados, correlation id
    log.ts                  logs estructurados (JSON) con redacción de secretos
  worker/index.ts           proceso independiente: Worker BullMQ + cierre ordenado
  env.ts                    env validado con Zod
prisma/schema.prisma, migrations/, seed-demo.ts
```
Decisiones clave (el porqué):
- **Scheduler = BullMQ Job Schedulers** (`upsertJobScheduler` por monitor con `every`); se sincroniza al crear/editar/pausar/borrar. Sin cron propio: BullMQ ya garantiza una sola programación por clave → evita duplicados. Jobs con `jobId` determinista (`monitorId:slot`) para idempotencia; "Check now" encola `manual:monitorId:<ventana>` + límite en Redis (p. ej. 1/30 s por monitor, 20/h por usuario).
- **Worker** separado ejecutado con `tsx` (dev y prod) para compartir `src/server` sin build aparte; concurrencia configurable (`WORKER_CONCURRENCY`, def. 10), `SIGTERM` → `worker.close()` + desconexión Prisma/Redis. Reintentos BullMQ solo para errores internos (DB/Redis caídos), nunca para fallos del endpoint (eso es un resultado, no un error).
- **Auth.js v5**: Credentials (email + contraseña con hash argon2/bcrypt) exige estrategia **JWT**; se mantienen `Account`/`Session` del adaptador Prisma en el esquema (requisito del brief y listos para GitHub OAuth futuro) y se documenta por qué la sesión es JWT. Autorización siempre en servidor: cada consulta filtra por `userId`; guard `requireOwner(monitorId)`.
- **SSRF**: solo http/https; resolución DNS propia; rechazo de loopback, privadas, link-local, CGNAT, multicast, reservadas v4/v6, IPv4-mapped, `169.254.169.254`/`metadata.google.internal`; conexión con `undici.Agent` cuyo `connect.lookup` devuelve la IP ya validada (anti DNS rebinding); `redirect: 'manual'` (3xx se registra tal cual; no se siguen saltos); timeout por `AbortSignal`, cuerpo nunca leído más allá de un límite (se descarta). Dependencia pequeña `ipaddr.js` para rangos CIDR v4/v6 (justificada: evitar errores en IPv6). Validación en la API y otra vez en el worker.
- **Uptime** = éxitos / comprobaciones válidas del periodo (las pausas no generan checks); `N/A` si no hay datos. "Degraded" = éxito con latencia > umbral (cuenta como disponible, se muestra aparte).
- **Incidentes**: índice único parcial "un incidente abierto por monitor" en Postgres (`WHERE status <> 'RESOLVED'`) + transacción → imposible duplicar aun con concurrencia.
- **Demo**: usuario demo con `isDemo`; sesión demo de solo lectura (mutaciones rechazadas en servidor); sus monitores nunca se programan; datos sintéticos de 30 días generados por `seed-demo.ts`, marcados `synthetic=true` y rotulados en UI ("Datos de demostración").
- **Retención**: job diario que borra `CheckResult` > 90 días (configurable `RETENTION_DAYS`).
- **Rate limiting** de API y login: ventana fija en Redis.
- **Observabilidad**: logger JSON propio (sin dependencia), `x-correlation-id` en API y propagado al job; `/api/health` (proceso vivo) y `/api/ready` (DB + Redis); contadores del worker (procesados, fallidos, duración) en Redis, visibles en `/settings` o `/api/ready`.

## Fases (un brief de Codex por fase; cada una cierra con lint + typecheck + tests en verde y commit)
1. **Base y diseño**: scaffold Next + TS strict + Tailwind + shadcn/ui + ESLint; `env.ts`; Docker Compose dev (Postgres, Redis); estructura de carpetas; CI esqueleto; PLAN.md y README inicial. **Impeccable**: dirección visual (el brief fija paleta, tipografía y tono; Impeccable define composición de landing y shell del dashboard) → DESIGN.md.
2. **BD, auth y API**: esquema Prisma (User, Account, Session, Monitor, CheckResult, Incident, IncidentEvent, Notification) con FKs, índices `(monitorId, checkedAt)`, enums, UTC; migraciones; Auth.js (registro/login); middleware de rutas privadas; API v1 de monitores con Zod, errores centralizados, paginación, rate limit; tests de integración contra Postgres de Docker.
3. **Motor**: SSRF + ejecutor HTTP + clasificación (éxito, código inesperado, timeout, DNS, conexión, TLS, latencia alta); colas, scheduler, worker, Check now; servidor HTTP de pruebas local (sin APIs externas); tests unitarios SSRF e integración de jobs.
4. **Monitores, dashboard y métricas**: CRUD UI (crear, editar, pausar, reactivar, borrar) con búsqueda/filtros/orden/paginación; dashboard con KPIs y gráficas Recharts (24 h / 7 d / 30 d) calculadas en SQL; detalle del monitor; `/analytics`.
5. **Incidentes y estado**: apertura/resolución automática, timeline, estados Open/Investigating/Resolved, notificaciones in-app, correo opcional por driver; `/incidents`, `/status` pública (demo).
6. **Landing, responsive y demo**: landing (hero, vista del dashboard real con datos demo rotulados, flujo, ejemplo de status, CTA demo, footer funcional; sin clientes ni cifras inventadas); `/demo` y seed; `/docs`; revisión responsive.
7. **Seguridad, tests, Docker y CI**: Dockerfile multi-stage (usuario no root), compose prod con healthchecks y volúmenes; E2E Playwright completos; CI con jobs lint/typecheck/unit/integration (servicios Postgres+Redis)/E2E/build/docker build; `/security-review` (requiere remoto).
8. **Docs y auditoría**: README en inglés (Mermaid, API OpenAPI + curl, despliegue Vercel + Railway/Render documentado), `docs/LEARNING.md` en español con preguntas de entrevista; informe final con resultados reales; nota en Obsidian; actualizar Pulse en el Lab del portafolio (de "Planned" a proyecto real) cuando haya repo público.

## Casos límite (a cubrir en briefs y tests)
- Sin datos: KPIs y uptime en `N/A`, empty states con CTA a crear monitor.
- Concurrencia: dos jobs del mismo slot (idempotencia por jobId), dos fallos simultáneos (índice único de incidente abierto), Check now repetido (rate limit).
- Cambios de configuración: editar intervalo/pausar/borrar resincroniza el scheduler; borrar monitor con incidente abierto (cascade o cierre).
- Worker caído o Redis caído: la app sigue sirviendo lectura; `/api/ready` falla; jobs se reanudan al volver.
- Endpoint lento/enorme/redirige: timeout, límite de bytes, 3xx sin seguir.
- DNS rebinding y URLs tramposas (`http://0x7f000001`, `[::ffff:127.0.0.1]`, credenciales en URL, puertos raros).
- Zonas horarias: todo UTC en BD; periodos calculados en UTC, mostrados en hora local.
- Demo: intento de mutar con sesión demo → 403; demo nunca ejecuta checks.
- Autorización cruzada: acceder a `/api/v1/monitors/:id` ajeno → 404 (no filtrar existencia).

## Verificación
- Cada fase: `pnpm lint`, `pnpm typecheck`, `pnpm test` (y `test:integration` con Docker) en verde; Claude los ejecuta, no solo Codex.
- Fase 3+: levantar `docker compose up`, crear un monitor contra el servidor de pruebas local y ver checks en Postgres; forzar caída → incidente abierto → recuperación → resuelto.
- Fase 4+: revisar UI en navegador (Playwright MCP) a 390/834/1440, oscuro y claro.
- Fase 7: CI en verde en GitHub; `docker compose up --build` desde cero sigue el README.
- Cierre: informe con resultados reales (sin afirmar tests no ejecutados).

## Requisitos previos de Miranda
- Abrir **Docker Desktop** antes de la fase 1 (instalado, pero el daemon está apagado).
- Autorizar al cerrar la fase 1: crear repo GitHub `pulse` y push.
- Más adelante (opcional): elegir hosting del worker si se quiere demo pública en vivo (puede costar).
