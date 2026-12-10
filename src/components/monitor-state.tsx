import { CircleCheck, CirclePause, OctagonX, TriangleAlert, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MonitorState } from "@/app/(app)/overview/demo-monitors";

const states: Record<MonitorState, { label: string; icon: LucideIcon; className: string }> = {
  down: { label: "Down", icon: OctagonX, className: "text-down" },
  degraded: { label: "Degraded", icon: TriangleAlert, className: "text-degraded" },
  up: { label: "Up", icon: CircleCheck, className: "text-up" },
  paused: { label: "Paused", icon: CirclePause, className: "text-muted-foreground" },
};

/** State word plus shape, so state never depends on colour alone. */
export function MonitorStateLabel({ state, className }: { state: MonitorState; className?: string }) {
  const { label, icon: Icon, className: tone } = states[state];
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-label font-bold tracking-[0.08em] uppercase", tone, className)}>
      <Icon aria-hidden className="size-4 shrink-0" strokeWidth={2.25} />
      {label}
    </span>
  );
}

export function monitorStateWord(state: MonitorState): string {
  return states[state].label;
}
