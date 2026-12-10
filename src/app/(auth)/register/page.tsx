import Link from "next/link";
import { AuthForm } from "../auth-form";

export default function RegisterPage() {
  return (
    <>
      <h1 className="mb-4 border-b-2 border-dashed border-border pb-4 font-label text-[30px] leading-none font-bold tracking-[0.04em] uppercase">Create account</h1>
      <AuthForm registering />
      <p className="mt-4 border-t-2 border-dashed border-border pt-4 text-sm">
        Already have an account? <Link className="underline" href="/login">Sign in</Link>
      </p>
    </>
  );
}
