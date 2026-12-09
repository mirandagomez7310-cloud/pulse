import { describe, expect, it } from "vitest";
import { parseServerEnv } from "./env.schema";

const valid = {
  DATABASE_URL: "postgresql://localhost:5432/pulse",
  REDIS_URL: "redis://localhost:6379",
  AUTH_SECRET: "fake-secret-for-tests-only-change-me",
};

describe("parseServerEnv", () => {
  it("accepts valid values, coerces integers and applies defaults", () => {
    expect(parseServerEnv({ ...valid, WORKER_CONCURRENCY: "15" })).toEqual({
      ...valid,
      APP_URL: "http://localhost:3000",
      WORKER_CONCURRENCY: 15,
      RETENTION_DAYS: 90,
      MAIL_DRIVER: "none",
    });
  });

  it("reports invalid keys without exposing values", () => {
    expect(() =>
      parseServerEnv({ ...valid, DATABASE_URL: "fake-url-value", AUTH_SECRET: "too-short" }),
    ).toThrow(/^Invalid server environment variables: DATABASE_URL, AUTH_SECRET$/);
  });

  it("requires a nonblank Resend key when Resend is enabled", () => {
    for (const RESEND_API_KEY of [undefined, "  "]) {
      expect(() => parseServerEnv({ ...valid, MAIL_DRIVER: "resend", RESEND_API_KEY }))
        .toThrow(/^Invalid server environment variables: RESEND_API_KEY$/);
    }
  });

  it("accepts Resend with a key", () => {
    expect(parseServerEnv({ ...valid, MAIL_DRIVER: "resend", RESEND_API_KEY: "fake-key" })
      .MAIL_DRIVER).toBe("resend");
  });
});
