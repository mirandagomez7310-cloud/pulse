import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-8">
      <section className="paper w-full max-w-[400px] border border-border bg-card p-6 text-foreground">
        {children}
      </section>
    </main>
  );
}
