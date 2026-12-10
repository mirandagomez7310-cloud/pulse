import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// CI supplies its own environment and client generation needs no database URL.
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
