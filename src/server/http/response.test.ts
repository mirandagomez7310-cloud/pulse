import { describe, expect, it } from "vitest";
import { fail, ok } from "./response";

describe("HTTP responses", () => {
  it("wraps data with status 200 by default", async () => {
    const response = ok({ name: "Pulse" });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: { name: "Pulse" } });
  });

  it("forwards custom response options", async () => {
    const response = ok(null, { status: 201, headers: { "x-correlation-id": "test" } });
    expect(response.status).toBe(201);
    expect(response.headers.get("x-correlation-id")).toBe("test");
    expect(await response.json()).toEqual({ data: null });
  });

  it("returns an error without optional details", async () => {
    const response = fail(404, "NOT_FOUND", "Not found");
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: { code: "NOT_FOUND", message: "Not found" } });
  });

  it("includes supplied error details", async () => {
    const response = fail(400, "INVALID", "Invalid request", { field: "name" });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: { code: "INVALID", message: "Invalid request", details: { field: "name" } },
    });
  });
});
