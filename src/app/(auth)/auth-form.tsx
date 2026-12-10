"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { login, register } from "./actions";

const input = "h-9 w-full rounded-sm border border-[#9aa0a7] bg-white px-3 text-[15px] text-foreground";
const label = "space-y-1 font-label text-[13px] font-semibold tracking-[0.1em] text-muted-foreground uppercase";

export function AuthForm({ registering, next }: { registering: boolean; next?: string }) {
  const [state, action, pending] = useActionState(registering ? register : login, { error: "" });

  return (
    <form action={action} aria-busy={pending} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      {registering && (
        <div className={label}>
          <label htmlFor="name">Name (optional)</label>
          <input className={`${input} font-sans font-normal normal-case tracking-normal`} id="name" name="name" autoComplete="name" maxLength={80} />
        </div>
      )}
      <div className={label}>
        <label htmlFor="email">Email</label>
        <input className={`${input} font-sans font-normal normal-case tracking-normal`} id="email" name="email" type="email" autoComplete="username" maxLength={254} required />
      </div>
      <div className={label}>
        <label htmlFor="password">Password</label>
        <input className={`${input} font-sans font-normal normal-case tracking-normal`} id="password" name="password" type="password" autoComplete={registering ? "new-password" : "current-password"} minLength={12} maxLength={128} aria-describedby={registering ? "password-hint" : undefined} required />
        {registering && <p id="password-hint" className="font-sans font-normal tracking-normal normal-case">Use 12–128 characters.</p>}
      </div>
      {state.error && <p role="alert" className="text-sm text-down">{state.error}</p>}
      <Button className="w-full bg-[#0b0d10] text-white hover:bg-[#232529]" type="submit" disabled={pending}>
        {pending ? (registering ? "Creating account…" : "Signing in…") : (registering ? "Create account" : "Sign in")}
      </Button>
    </form>
  );
}
