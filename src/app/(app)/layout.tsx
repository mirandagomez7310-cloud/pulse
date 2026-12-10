import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/server/auth/config";
import { RailNav } from "./rail-nav";

export default async function AppLayout({ children }: { children: ReactNode }) {
  if (!(await auth())?.user?.id) redirect("/login");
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
        <div className="mt-auto px-5">
          <form action={async () => {
            "use server";
            await signOut({ redirectTo: "/login" });
          }}>
            <button className="h-10 font-label text-[15px] font-semibold tracking-[0.08em] uppercase hover:underline" type="submit">Sign out</button>
          </form>
          <p className="hidden text-[13px] leading-snug text-rail-muted md:block">
            Worker not connected yet.
            <br />
            Checks start in phase 3.
          </p>
        </div>
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
