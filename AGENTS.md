# Pulse

Pulse monitorea disponibilidad y latencia de APIs.
La aplicación usa Next.js App Router y TypeScript estricto.
El backend se organiza como un monolito modular con un worker independiente.
Postgres guarda los datos y Redis soporta la cola de trabajos.
El stack local se ejecuta con Docker Compose para la infraestructura.

## Flujo de trabajo

- Claude decide y escribe los briefs por fase en `docs/tasks/`.
- Codex implementa el brief y deja lint, typecheck, test y build en verde.
- Codex no escribe en `.git`, incluidos commits y staging.

## Reglas

- `PLAN.md` manda en arquitectura y alcance.
- Las dependencias nuevas requieren aprobación.
- No inventes datos. Rotula siempre los datos de demostración.
- No guardes secretos en el repositorio.
- Usa Server Components por defecto.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
