# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: developers and SREs who own HTTP APIs and endpoints and need to know when one goes down or slows before their users notice. They work at a desk, often with the dashboard open beside other tools, and return to it when something changes (an incident opens, latency climbs).

Secondary: recruiters and tech leads evaluating the author's portfolio. They meet the product through the public landing and the read-only `/demo` session, judging it as they would a real tool, not a mock-up.

## Product Purpose
Pulse checks HTTP endpoints on a schedule, records uptime and latency, opens an incident automatically when a monitor fails and resolves it when it recovers, and publishes a status page. Success: a user can add a monitor, see real checks arrive, and follow an incident from detection to recovery, all with data the system actually produced.

## Positioning
A working, self-hostable monitoring product built end to end (Next.js app plus an independent BullMQ worker, Postgres, Redis), with SSRF-hardened checks and idempotent incident handling. Tagline: "Know before it breaks."

## Operating Context
- Routes: landing `/`, `/demo`, dashboard, monitors (list, detail, create/edit), `/analytics`, `/incidents`, public `/status`, `/settings`, `/docs`.
- Periods shown: 24 h / 7 d / 30 d. Everything stored in UTC, shown in local time.
- Monitor states: up, degraded (success above latency threshold), down, paused; uptime `N/A` without data.
- Incident states: Open, Investigating, Resolved, with a timeline.
- Runs locally with Docker Compose; no public deployment yet.

## Capabilities and Constraints
- Interface is bilingual: English by default, Spanish available.
- Dark and light themes.
- Stack: Next.js 16, TypeScript strict, Tailwind 4, shadcn/ui, Lucide, Recharts.
- Demo user is read-only; its data is synthetic (30 days) and must be labelled as demo data in the UI.

## Evidence on Hand
No customers, testimonials, logos or usage figures exist. Never invent them. The only data shown publicly is the labelled synthetic demo dataset or real checks.

## Product Principles
- Truth over polish: every number on screen comes from real or explicitly labelled demo data.
- State first: a glance answers "is anything broken right now?"
- Failure is the main case, not the edge case: down, degraded, empty and loading states are designed, not leftovers.
- Calm until it matters: the interface stays quiet when all is well and makes a problem unmistakable.

## Accessibility & Inclusion
WCAG 2.2 AA. Status never relies on colour alone (icon or text alongside). Respect reduced motion.
