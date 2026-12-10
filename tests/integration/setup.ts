import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import type { TestProject } from "vitest/node";
import { PrismaClient } from "../../src/server/db/generated/client";

declare module "vitest" {
  interface ProvidedContext {
    integrationEnv: Record<string, string>;
  }
}

export default async function setup(project: TestProject) {
  if (existsSync(".env")) process.loadEnvFile(".env");
  const testUrl = new URL(process.env.DATABASE_URL_TEST ?? "postgresql://pulse:pulse@127.0.0.1:5432/pulse_test");
  if (testUrl.pathname !== "/pulse_test") throw new Error("Integration tests require the pulse_test database.");
  const adminUrl = new URL(testUrl);
  adminUrl.pathname = "/postgres";
  const admin = new PrismaClient({ adapter: new PrismaPg({ connectionString: adminUrl.href }) });

  try {
    const databases = await admin.$queryRaw<{ datname: string }[]>`SELECT datname FROM pg_database WHERE datname = 'pulse_test'`;
    if (!databases.length) await admin.$executeRaw`CREATE DATABASE pulse_test`;
  } finally {
    await admin.$disconnect();
  }

  const integrationEnv = {
    DATABASE_URL: testUrl.href,
    REDIS_URL: process.env.REDIS_URL ?? "redis://127.0.0.1:6379",
    AUTH_URL: "http://localhost:3000",
    AUTH_SECRET: randomBytes(32).toString("hex"),
  };
  execSync("corepack pnpm db:deploy", {
    env: { ...process.env, ...integrationEnv },
    stdio: "inherit",
  });
  project.provide("integrationEnv", integrationEnv);
}
