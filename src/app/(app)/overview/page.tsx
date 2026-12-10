import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { Plus, Search } from "lucide-react";
import { z } from "zod";
import { buttonVariants } from "@/components/ui/button";
import { MonitorStateLabel } from "@/components/monitor-state";
import { cn } from "@/lib/utils";
import { LocalTime } from "@/components/local-time";
import { ChangeMarker, ChangeRow } from "./change-marker";
import { byUrgency, demoMonitors, type DemoMonitor } from "./demo-monitors";

export const metadata: Metadata = { title: "Overview · Pulse" };

const searchSchema = z.object({
  q: z.string().trim().max(100).catch(""),
  state: z.enum(["all", "down", "degraded", "up", "paused"]).catch("all"),
  m: z.string().max(100).optional().catch(undefined),
});

type Search = z.infer<typeof searchSchema>;

const labelClass = "font-label text-[13px] font-semibold tracking-[0.1em] text-muted-foreground uppercase";

function hrefWith(search: Search, m: string) {
  const params = new URLSearchParams();
  if (search.q) params.set("q", search.q);
  if (search.state !== "all") params.set("state", search.state);
  params.set("m", m);
  return `/overview?${params}#pass`;
}

const fmtMs = (ms: number | null) => (ms === null ? "—" : `${ms.toLocaleString("en-US")} ms`);
const fmtUptime = (u: number | null) => (u === null ? "N/A" : `${u.toFixed(2)} %`);
const fmtInterval = (s: number | null) => (s === null ? "—" : s < 60 ? `${s} s` : `${s / 60} min`);

export default async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const search = searchSchema.parse(await searchParams);
  const all = [...demoMonitors].sort(byUrgency);
  const needle = search.q.toLowerCase();
  const rows = all.filter(
    (m) =>
      (search.state === "all" || m.state === search.state) &&
      (!needle || m.name.toLowerCase().includes(needle) || m.url.toLowerCase().includes(needle)),
  );
  const selected = all.find((m) => m.id === search.m) ?? rows[0] ?? all[0];
  const count = (s: DemoMonitor["state"]) => all.filter((m) => m.state === s).length;

  return (
    <div className="xl:grid xl:min-h-dvh xl:grid-cols-[1fr_400px]">
      <main className="min-w-0 px-5 py-6 md:px-7">
        <header className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <h1 className="font-label text-[30px] leading-none font-bold tracking-[0.04em] uppercase">
            Monitors <span className="text-muted-foreground">· by urgency</span>
          </h1>
          <p className="rounded-sm border border-input px-2 py-0.5 text-[13px] text-muted-foreground">
            Demo data · synthetic
          </p>
          <button type="button" disabled title="Creating monitors arrives in phase 4" className={cn(buttonVariants(), "ml-auto")}>
            <Plus aria-hidden />
            New monitor
          </button>
        </header>

        <dl className="mt-6 grid grid-cols-2 border-y border-foreground/80 sm:grid-cols-4">
          {(
            [
              ["Down", count("down"), "text-down"],
              ["Degraded", count("degraded"), "text-degraded"],
              ["Up", count("up"), ""],
              ["Paused", count("paused"), "text-muted-foreground"],
            ] as const
          ).map(([label, n, tone]) => (
            <div key={label} className="flex items-baseline justify-between gap-3 border-border px-3 py-2.5 not-last:border-r first:pl-0">
              <dt className={labelClass}>{label}</dt>
              <dd className={cn("font-label text-[28px] leading-none font-bold", n > 0 && tone)}>{n}</dd>
            </div>
          ))}
        </dl>

        <form action="/overview" className="mt-5 flex flex-wrap gap-2" role="search">
          <label className="relative min-w-56 flex-1">
            <span className="sr-only">Search monitors</span>
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              name="q"
              defaultValue={search.q}
              placeholder="Search by name or URL"
              className="h-9 w-full rounded-sm border border-input bg-card pr-3 pl-9 text-[15px] placeholder:text-muted-foreground"
            />
          </label>
          <label>
            <span className="sr-only">Filter by state</span>
            <select
              name="state"
              defaultValue={search.state}
              className="h-9 rounded-sm border border-input bg-card px-3 text-[15px]"
            >
              <option value="all">All states</option>
              <option value="down">Down</option>
              <option value="degraded">Degraded</option>
              <option value="up">Up</option>
              <option value="paused">Paused</option>
            </select>
          </label>
          <button type="submit" className={buttonVariants({ variant: "outline" })}>
            Apply
          </button>
        </form>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-separate border-spacing-0 text-left text-[15px]">
            <caption className="sr-only">Monitors ordered by urgency, worst state first</caption>
            <thead>
              <tr className="[&>th]:border-b [&>th]:border-foreground/80">
                {["Status", "Monitor", "Next check", "p95", "24 h", "Change"].map((h) => (
                  <th
                    key={h}
                    scope="col"
                    className={cn(
                      labelClass,
                      "px-2 py-2 whitespace-nowrap first:pl-0 last:pr-0 sm:px-3",
                      h !== "Status" && h !== "Monitor" && "text-right",
                      h === "Next check" && "hidden xl:table-cell",
                      h === "p95" && "hidden sm:table-cell",
                      h === "Change" && "hidden md:table-cell",
                    )}
                  >
                    {h === "Change" ? <span className="sr-only">Change</span> : h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => {
                const isSelected = m.id === selected?.id;
                return (
                  <ChangeRow
                    key={m.id}
                    changed={m.changedUnseen}
                    className={cn("[&>td]:border-b [&>td]:border-border", isSelected && "[&>td]:bg-card")}
                  >
                    <td className="py-2.5 pr-2 align-top whitespace-nowrap sm:pr-3">
                      <MonitorStateLabel state={m.state} />
                    </td>
                    <td className="w-full px-2 py-2.5 align-top sm:px-3">
                      <Link
                        href={hrefWith(search, m.id)}
                        aria-current={isSelected ? "true" : undefined}
                        className="font-medium underline-offset-4 hover:underline aria-[current]:underline"
                      >
                        {m.name}
                      </Link>
                      <div className="mt-1.5 md:hidden">
                        <ChangeMarker changed={m.changedUnseen} since={m.since} monitorName={m.name} />
                      </div>
                      <p className="mt-0.5 hidden font-mono text-[13px] text-muted-foreground md:block md:max-w-56" title={`${m.method} https://${m.url}`}>
                        {m.method}{" "}
                        {/* Wrap long URLs only after "/" so hosts never split at a hyphen. */}
                        {m.url.split(/(?=\/)/).map((part, i) => (
                          <Fragment key={i}>
                            {i > 0 && <wbr />}
                            <span className="whitespace-nowrap">{part}</span>
                          </Fragment>
                        ))}
                      </p>
                    </td>
                    <td className="hidden px-3 py-2.5 text-right align-top whitespace-nowrap xl:table-cell">
                      {m.nextCheck ? <LocalTime iso={m.nextCheck} seconds /> : "—"}
                    </td>
                    <td className="hidden px-3 py-2.5 text-right align-top whitespace-nowrap sm:table-cell">{fmtMs(m.p95Ms)}</td>
                    <td className="py-2.5 pl-2 text-right align-top whitespace-nowrap sm:pl-3">{fmtUptime(m.uptime24h)}</td>
                    <td className="hidden py-2 pl-4 text-right align-top md:table-cell">
                      <ChangeMarker changed={m.changedUnseen} since={m.since} monitorName={m.name} />
                    </td>
                  </ChangeRow>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && (
            <p className="border-b border-border py-10 text-center text-muted-foreground">
              No monitors match this search.{" "}
              <Link href="/overview" className="font-medium text-foreground underline">
                Clear filters
              </Link>
            </p>
          )}
        </div>
        <p className="mt-3 text-[13px] text-muted-foreground">Times in your local time zone. Uptime counts degraded checks as available.</p>
      </main>

      {selected && <Pass monitor={selected} />}
    </div>
  );
}

function Pass({ monitor: m }: { monitor: DemoMonitor }) {
  const tear = "border-b-2 border-dashed border-border py-4";
  return (
    <aside
      id="pass"
      aria-label={`${m.name} details`}
      className="paper scroll-mt-28 border-t border-border bg-card text-card-foreground px-6 py-6 xl:sticky xl:top-0 xl:h-dvh xl:overflow-y-auto xl:border-t-0 xl:border-l"
    >
      <div className={cn(tear, "flex items-baseline justify-between gap-3 pt-0")}>
        <h2 className="text-[22px] leading-tight font-semibold">{m.name}</h2>
        <span className={labelClass}>{m.incident ? `Incident #${m.incident}` : "No incident"}</span>
      </div>
      <div className={tear}>
        <p className={labelClass}>Status</p>
        <MonitorStateLabel
          state={m.state}
          className="mt-1 text-[56px] leading-none tracking-[0.04em] [&_svg]:size-11"
        />
        <p className="mt-2 text-[15px] text-muted-foreground">
          Since <LocalTime iso={m.since} />
        </p>
      </div>
      <dl className={cn(tear, "grid grid-cols-3 gap-3")}>
        {(
          [
            ["Method", m.method],
            ["Expect", String(m.expectStatus)],
            ["Timeout", `${m.timeoutSec} s`],
            ["Interval", fmtInterval(m.intervalSec)],
            ["p95 24 h", fmtMs(m.p95Ms)],
            ["Uptime 24 h", fmtUptime(m.uptime24h)],
          ] as const
        ).map(([k, v]) => (
          <div key={k}>
            <dt className={labelClass}>{k}</dt>
            <dd className="mt-0.5 font-label text-[22px] font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <div className={tear}>
        <p className={labelClass}>Endpoint</p>
        <p className="mt-1 font-mono text-[14px] break-all">https://{m.url}</p>
      </div>
      <div className="py-4">
        <p className={labelClass}>Last result</p>
        <p className="mt-1 text-[17px] font-medium">{m.lastResult}</p>
      </div>
    </aside>
  );
}
