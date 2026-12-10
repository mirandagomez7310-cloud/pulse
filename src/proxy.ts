import { NextResponse } from "next/server";
import { auth } from "@/server/auth/config";

export const proxy = auth((request) => {
  if (request.auth?.user?.id) return;
  const login = new URL("/login", request.url);
  login.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(login);
});

export const config = { matcher: ["/overview/:path*"] };
