import type { ReactNode } from "react";
import Link from "next/link";
import { RailNav } from "./rail-nav";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[200px_1fr]">
      <nav
        aria-label="Main"
        className="sticky top-0 z-10 flex flex-col bg-rail text-rail-foreground md:h-dvh md:py-5"
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 px-5 pt-4 pb-3 font-label text-[22px] font-bold tracking-[0.14em] uppercase md:pt-0 md:pb-6"
        >
          <span aria-hidden className="grid grid-cols-3 gap-[2px]">
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} className={i === 4 ? "size-[5px] bg-rail-muted" : "size-[5px] bg-rail-foreground"} />
            ))}
          </span>
          Pulse
        </Link>
        <RailNav />
        <p className="mt-auto hidden px-5 text-[13px] leading-snug text-rail-muted md:block">
          Worker not connected yet.
          <br />
          Checks start in phase 3.
        </p>
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
