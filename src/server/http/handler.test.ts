import { afterEach, expect, it, vi } from "vitest";
import { z } from "zod";
import { handle, HttpError } from "./handler";

const request = new Request("http://localhost", { headers: { "x-correlation-id": "test-id" } });
afterEach(() => vi.restoreAllMocks());

it.each([
  ["UNAUTHORIZED", 401],
  ["FORBIDDEN", 403],
  ["NOT_FOUND", 404],
  ["RATE_LIMITED", 429],
  ["UNAVAILABLE", 503],
] as const)("maps %s to %i", async (code, status) => {
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
  const retryAfter = status === 429 ? 12 : undefined;
  const response = await handle(async () => { throw new HttpError(code, "Message", retryAfter); })(request);
  expect(response.status).toBe(status);
  expect(response.headers.get("x-correlation-id")).toBe("test-id");
  expect(response.headers.get("Retry-After")).toBe(retryAfter ? "12" : null);
  expect(await response.json()).toEqual({ error: { code, message: "Message" } });
});

it("includes Zod issue details and generates a correlation ID", async () => {
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
  const run = handle(async () => {
    z.object({ name: z.string() }).parse({});
    return new Response();
  });
  const response = await run(new Request("http://localhost"));
  expect(response.status).toBe(422);
  expect(response.headers.get("x-correlation-id")).toMatch(/^[a-f0-9-]{36}$/);
  expect(await response.json()).toMatchObject({
    error: { code: "VALIDATION", details: [{ path: ["name"] }] },
  });
});

it("hides unexpected error details", async () => {
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
  const response = await handle(async () => { throw new Error("Internal detail"); })(request);
  expect(response.status).toBe(500);
  expect(await response.json()).toEqual({ error: { code: "INTERNAL", message: "Internal server error." } });
});
