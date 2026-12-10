import Redis from "ioredis";
import { getEnv } from "@/env";
import { log } from "../log";

const globalRedis = globalThis as typeof globalThis & { pulseRedis?: Redis };
let redis: Redis | undefined;

export function getRedis() {
  if (globalRedis.pulseRedis) return globalRedis.pulseRedis;
  if (redis) return redis;
  redis = new Redis(getEnv().REDIS_URL, {
    maxRetriesPerRequest: null,
    lazyConnect: true,
    connectTimeout: 1000,
    commandTimeout: 1500,
    enableOfflineQueue: false,
  });
  redis.on("error", (error) => log.warn("Redis connection error", { error }));
  if (process.env.NODE_ENV !== "production") globalRedis.pulseRedis = redis;
  return redis;
}
