---
version: 1
slug: "src-app-app-layout-tsx"
primary_target: "src/app/(app)/layout.tsx"
related_targets: ["src/app/(app)/overview/page.tsx","src/app/globals.css"]
---

## Scope
Dashboard shell of Pulse (rail navigation, page header, Overview monitor board) plus the shared design tokens (light and dark). Mode: Operate. The landing (`/`, F6) is a Persuade surface in this same world and gets its own brief then.

## Audience and task
Developers and SREs glancing at a second monitor: is anything broken, what changed since I last looked, which monitor do I open. Reviewers reach it through `/demo`.

## Constraints
Standard web controls (shadcn/ui, Radix). Bilingual EN/ES. Demo data always labelled. State never by colour alone. Fixture data here is a stand-in until F4 queries.

## Direction contract
THESIS: The monitor list is a departures board ordered by urgency, not a grid of KPI cards; refuses the category's dark dashboard of four stat cards, a line chart and a dotted table.
OWN-WORLD: Gate-board ink ground (#111418) or panel light (#E6E8EB/white); condensed uppercase labels with tabular figures; hairline rows, no rounded cards; one alert yellow reserved for "changed, not yet seen"; red only for down, orange for degraded; detail shown as a segmented pass with dashed tear lines.
STORY: The visitor sees at once how many monitors are down or degraded, sees which ones changed since they last looked (lit yellow until acknowledged), and opens one to read its pass: state, since when, incident, request settings, last result.
FIRST VIEWPORT: Left rail 200px (wordmark, nav, worker status). Main: condensed uppercase title "Monitors · by urgency", demo label, filter/search row, primary "New monitor" at the right; board table (status, monitor, endpoint, next check, p95, 24 h uptime, change marker). Right column 400px: the selected monitor as a segmented pass, status word monumental.
FORM: Gate Board challenger (vernacular-ephemera-boarding-pass-and-gate-board), chosen by the user over the assigned Watch Log; seed:b22dc801b456f42f. Signature interaction: a changed row reranks in place (motion preserves row identity) and holds its yellow marker until acknowledged.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved
Acknowledge persistence: client-side last-seen (no schema change) vs a server field; decide in F4.
Rerank in place: the fixture is static, so a row moving to its new rank when its state changes cannot fire yet. Build it in F4 with live data (motion preserves row identity: FLIP or view transitions). Today the Ack fades the chip and the row tint instead of cutting.
