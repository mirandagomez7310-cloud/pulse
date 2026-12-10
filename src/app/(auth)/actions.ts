"use server";

import { CredentialsSignin } from "next-auth";
import { signIn } from "@/server/auth/config";
import { credentialsSchema, registrationSchema, registerUser } from "@/server/auth/credentials";
import { safeNext } from "@/server/auth/redirect";

type FormState = { error: string };

export async function login(_state: FormState, form: FormData): Promise<FormState> {
  const credentials = credentialsSchema.safeParse(Object.fromEntries(form));
  if (!credentials.success) return { error: "Email or password is incorrect." };
  try {
    await signIn("credentials", { ...credentials.data, redirectTo: safeNext(form.get("next")) });
  } catch (error) {
    if (error instanceof CredentialsSignin) {
      if (error.code === "rate_limited") return { error: "Too many attempts. Try again in 15 minutes." };
      if (error.code === "unavailable") return { error: "Sign-in is temporarily unavailable. Try again shortly." };
      return { error: "Email or password is incorrect." };
    }
    throw error;
  }
  return { error: "" };
}

export async function register(_state: FormState, form: FormData): Promise<FormState> {
  const parsed = registrationSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Enter a valid email, a password of 12–128 characters, and a name of at most 80 characters." };
  if (!await registerUser(parsed.data)) return { error: "Unable to create an account with these details." };
  form.set("next", "/overview");
  return login(_state, form);
}
