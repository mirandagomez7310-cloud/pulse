import { getRedis } from "../queue/redis";
import { log } from "../log";
import { HttpError } from "./handler";

let connecting: Promise<void> | undefined;

export async function rateLimit(key: string, limit: number, seconds: number) {
  const redis = getRedis();
  if (redis.status === "wait") {
    connecting = redis.connect().finally(() => { connecting = undefined; });
  }
  await connecting;
  const results = await redis.multi()
    .incr(key)
    .expire(key, seconds, "NX")
    .ttl(key)
    .exec();

  const count = results?.[0]?.[1];
  const resetSec = results?.[2]?.[1];
  if (results?.some(([error]) => error) || typeof count !== "number" ||
      typeof resetSec !== "number" || resetSec < 0) {
    throw new Error("Redis did not return a valid rate limit.");
  }
  return { allowed: count <= limit, remaining: Math.max(0, limit - count), resetSec: Math.max(1, resetSec) };
}

export async function limitApi(userId: string, writable: boolean) {
  let result;
  try {
    result = await rateLimit(`pulse:rate:api:${userId}`, 60, 60);
  } catch (error) {
    log.warn("API rate limit unavailable", { error });
    // Reads remain available, while writes and login require an active limiter.
    if (writable) throw new HttpError("UNAVAILABLE", "Rate limit unavailable.");
    return;
  }
  if (!result.allowed) throw new HttpError("RATE_LIMITED", "Too many requests.", result.resetSec);
}
