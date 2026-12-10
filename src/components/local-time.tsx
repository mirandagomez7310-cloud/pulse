"use client";

/**
 * Timestamps are stored in UTC and shown in the viewer's local time.
 * Same local day → "14:02" (or with seconds); otherwise → "Dec 2".
 * The server renders its own zone first, so the text may change on hydration.
 */
export function LocalTime({ iso, seconds = false }: { iso: string; seconds?: boolean }) {
  const date = new Date(iso);
  const sameDay = date.toDateString() === new Date().toDateString();
  const text = sameDay
    ? date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: seconds ? "2-digit" : undefined })
    : date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return (
    <time dateTime={iso} suppressHydrationWarning>
      {text}
    </time>
  );
}
