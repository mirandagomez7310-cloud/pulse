// Synthetic demo data for the shell. Replaced by real queries in F4; always shown labelled as demo.
export type MonitorState = "down" | "degraded" | "up" | "paused";

export type DemoMonitor = {
  id: string;
  name: string;
  method: "GET" | "HEAD" | "POST";
  url: string;
  state: MonitorState;
  intervalSec: number | null;
  timeoutSec: number;
  expectStatus: number;
  nextCheck: string | null; // ISO 8601, UTC
  p95Ms: number | null;
  uptime24h: number | null; // percent, null = N/A
  since: string; // ISO 8601, UTC, last state change
  changedUnseen: boolean;
  incident: number | null;
  lastResult: string;
};

export const demoMonitors: DemoMonitor[] = [
  { id: "checkout-api", name: "Checkout API", method: "GET", url: "api.demo-shop.dev/health", state: "up", intervalSec: 30, timeoutSec: 10, expectStatus: 200, nextCheck: "2026-12-09T14:58:30Z", p95Ms: 212, uptime24h: 100, since: "2026-12-02T08:00:00Z", changedUnseen: false, incident: null, lastResult: "200 OK in 188 ms" },
  { id: "payments-webhook", name: "Payments webhook", method: "POST", url: "hooks.demo-shop.dev/pay", state: "down", intervalSec: 30, timeoutSec: 10, expectStatus: 200, nextCheck: "2026-12-09T14:58:30Z", p95Ms: null, uptime24h: 97.1, since: "2026-12-09T14:02:00Z", changedUnseen: true, incident: 14, lastResult: "Timeout after 10 s, 3 in a row" },
  { id: "auth-service", name: "Auth service", method: "GET", url: "auth.demo-shop.dev/ready", state: "up", intervalSec: 60, timeoutSec: 5, expectStatus: 200, nextCheck: "2026-12-09T14:59:00Z", p95Ms: 98, uptime24h: 100, since: "2026-11-28T08:00:00Z", changedUnseen: false, incident: null, lastResult: "200 OK in 91 ms" },
  { id: "search-api", name: "Search API", method: "GET", url: "api.demo-shop.dev/search?q=ping", state: "degraded", intervalSec: 60, timeoutSec: 10, expectStatus: 200, nextCheck: "2026-12-09T14:59:00Z", p95Ms: 1840, uptime24h: 99.94, since: "2026-12-09T13:41:00Z", changedUnseen: true, incident: null, lastResult: "200 OK in 1,912 ms, over the 1,000 ms threshold" },
  { id: "product-catalog", name: "Product catalog", method: "GET", url: "api.demo-shop.dev/products", state: "up", intervalSec: 60, timeoutSec: 10, expectStatus: 200, nextCheck: "2026-12-09T14:59:00Z", p95Ms: 304, uptime24h: 99.98, since: "2026-12-08T08:00:00Z", changedUnseen: false, incident: null, lastResult: "200 OK in 276 ms" },
  { id: "email-provider", name: "Email provider", method: "GET", url: "mail.demo-shop.dev/ping", state: "up", intervalSec: 300, timeoutSec: 10, expectStatus: 200, nextCheck: "2026-12-09T15:00:00Z", p95Ms: 188, uptime24h: 99.65, since: "2026-12-09T09:17:00Z", changedUnseen: false, incident: null, lastResult: "200 OK in 170 ms" },
  { id: "cdn-assets", name: "CDN assets", method: "HEAD", url: "cdn.demo-shop.dev/app.js", state: "up", intervalSec: 300, timeoutSec: 5, expectStatus: 200, nextCheck: "2026-12-09T15:00:00Z", p95Ms: 41, uptime24h: 100, since: "2026-11-30T08:00:00Z", changedUnseen: false, incident: null, lastResult: "200 OK in 38 ms" },
  { id: "inventory-sync", name: "Inventory sync", method: "GET", url: "api.demo-shop.dev/inventory", state: "up", intervalSec: 300, timeoutSec: 15, expectStatus: 200, nextCheck: "2026-12-09T15:00:00Z", p95Ms: 520, uptime24h: 100, since: "2026-12-05T08:00:00Z", changedUnseen: false, incident: null, lastResult: "200 OK in 488 ms" },
  { id: "public-status", name: "Public status page", method: "GET", url: "status.demo-shop.dev", state: "up", intervalSec: 300, timeoutSec: 10, expectStatus: 200, nextCheck: "2026-12-09T15:00:00Z", p95Ms: 76, uptime24h: 100, since: "2026-11-26T08:00:00Z", changedUnseen: false, incident: null, lastResult: "200 OK in 70 ms" },
  { id: "legacy-orders", name: "Legacy orders v1", method: "GET", url: "old.demo-shop.dev/orders", state: "paused", intervalSec: null, timeoutSec: 10, expectStatus: 200, nextCheck: null, p95Ms: null, uptime24h: null, since: "2026-12-01T08:00:00Z", changedUnseen: false, incident: null, lastResult: "Paused, no checks" },
];

const stateRank: Record<MonitorState, number> = { down: 0, degraded: 1, up: 2, paused: 3 };

/** Board order: worst state first, then changes not yet seen. */
export function byUrgency(a: DemoMonitor, b: DemoMonitor): number {
  return stateRank[a.state] - stateRank[b.state] || Number(b.changedUnseen) - Number(a.changedUnseen);
}
