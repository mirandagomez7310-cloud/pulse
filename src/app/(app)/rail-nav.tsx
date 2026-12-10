"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const items: { href: string; label: string; ready: boolean }[] = [
  { href: "/overview", label: "Overview", ready: true },
  { href: "/monitors", label: "Monitors", ready: false },
  { href: "/incidents", label: "Incidents", ready: false },
  { href: "/analytics", label: "Analytics", ready: false },
  { href: "/status", label: "Status page", ready: false },
  { href: "/settings", label: "Settings", ready: false },
];

const itemClass =
  "flex h-10 shrink-0 items-center justify-between gap-3 px-5 font-label text-[15px] font-semibold tracking-[0.08em] uppercase";

export function RailNav() {
  const pathname = usePathname();
  return (
    <ul className="flex min-w-0 overflow-x-auto [scrollbar-width:none] md:flex-col">
      {items.map((item) => {
        if (!item.ready) {
          // Routes arrive in F4/F5; shown so the shell's structure is honest about what is coming.
          return (
            <li key={item.href}>
              <span aria-disabled="true" className={cn(itemClass, "text-rail-muted/80")}>
                {item.label}
                <span className="text-[11px] font-medium">Soon</span>
              </span>
            </li>
          );
        }
        const current = pathname === item.href;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={current ? "page" : undefined}
              className={cn(
                itemClass,
                "text-rail-muted transition-colors hover:bg-rail-active hover:text-rail-foreground",
                current && "bg-rail-active text-rail-foreground",
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
