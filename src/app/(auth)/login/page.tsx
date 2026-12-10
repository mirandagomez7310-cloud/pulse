import Link from "next/link";
import { safeNext } from "@/server/auth/redirect";
import { AuthForm } from "../auth-form";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  return (
    <>
      <h1 className="mb-4 border-b-2 border-dashed border-border pb-4 font-label text-[30px] leading-none font-bold tracking-[0.04em] uppercase">Sign in</h1>
      <AuthForm registering={false} next={next} />
      <p className="mt-4 border-t-2 border-dashed border-border pt-4 text-sm">
        New to Pulse? <Link className="underline" href="/register">Create an account</Link>
      </p>
    </>
  );
}
