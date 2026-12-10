"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { LocalTime } from "@/components/local-time";

type Change = { unseen: boolean; ack: () => void };
const ChangeContext = createContext<Change>({ unseen: false, ack: () => {} });

/**
 * The board's signature: a changed row stays lit until someone acknowledges it.
 * The row owns the state so the marker can render in different cells per breakpoint.
 * shortcut: acknowledgement lives in component state only (resets on reload); persist it in F4.
 */
export function ChangeRow({ changed, className, children }: { changed: boolean; className?: string; children: ReactNode }) {
  const [seen, setSeen] = useState(false);
  const unseen = changed && !seen;
  return (
    <ChangeContext value={{ unseen, ack: () => setSeen(true) }}>
      <tr className={cn("[&>td]:transition-colors [&>td]:duration-300 [&>td]:ease-out", className, unseen && "[&>td]:bg-alert-tint")}>{children}</tr>
    </ChangeContext>
  );
}

export function ChangeMarker({ since, monitorName, changed }: { since: string; monitorName: string; changed: boolean }) {
  const { unseen, ack } = useContext(ChangeContext);
  if (!changed) return null;
  return (
    <button
      type="button"
      onClick={ack}
      disabled={!unseen}
      aria-hidden={!unseen || undefined}
      tabIndex={unseen ? undefined : -1}
      aria-label={`Acknowledge change on ${monitorName}`}
      className={cn(
        "inline-flex h-7 items-center gap-2 rounded-sm bg-alert px-2 font-label text-[13px] font-semibold tracking-[0.08em] whitespace-nowrap text-alert-ink uppercase transition-[opacity,visibility,filter] duration-300 ease-out hover:brightness-95",
        !unseen && "invisible opacity-0",
      )}
    >
      Changed <LocalTime iso={since} />
      <span aria-hidden className="border-l border-alert-ink/30 pl-2">
        Ack
      </span>
    </button>
  );
}
