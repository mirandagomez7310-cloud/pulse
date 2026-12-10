import { PrismaPg } from "@prisma/adapter-pg";
import { getEnv } from "@/env";
import { PrismaClient } from "./generated/client";

const globalDb = globalThis as typeof globalThis & { pulseDb?: PrismaClient };

export function getDb() {
  if (globalDb.pulseDb) return globalDb.pulseDb;
  const client = (db ??= new PrismaClient({
    adapter: new PrismaPg({ connectionString: getEnv().DATABASE_URL }),
  }));
  if (process.env.NODE_ENV !== "production") globalDb.pulseDb = client;
  return client;
}

let db: PrismaClient | undefined;
