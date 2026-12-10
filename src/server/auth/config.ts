import { createHash } from "node:crypto";
import { isIP } from "node:net";
import NextAuth, { CredentialsSignin, type DefaultSession } from "next-auth";
import type {} from "next-auth/jwt";
import Credentials from "next-auth/providers/credentials";
import { rateLimit } from "../http/rate-limit";
import { log } from "../log";
import { credentialsSchema, verifyCredentials } from "./credentials";

declare module "next-auth" {
  interface Session {
    user: { id: string; isDemo: boolean } & DefaultSession["user"];
  }

  interface User {
    isDemo: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    isDemo?: boolean;
  }
}

class LoginRateLimited extends CredentialsSignin {
  code = "rate_limited";
}

class LoginUnavailable extends CredentialsSignin {
  code = "unavailable";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials, request) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const forwardedIp = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "";
        const ip = isIP(forwardedIp) ? forwardedIp : "unknown";
        const fingerprint = createHash("sha256").update(JSON.stringify([ip, parsed.data.email])).digest("hex");
        let limit;
        try {
          limit = await rateLimit(`pulse:rate:login:${fingerprint}`, 5, 900);
        } catch (error) {
          log.warn("Login rate limit unavailable", { error });
          throw new LoginUnavailable();
        }
        if (!limit.allowed) throw new LoginRateLimited();
        return verifyCredentials(parsed.data);
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
        token.isDemo = user.isDemo;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = typeof token.id === "string" ? token.id : "";
      session.user.isDemo = token.isDemo === true;
      return session;
    },
  },
});
