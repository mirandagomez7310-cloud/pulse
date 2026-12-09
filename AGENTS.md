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
