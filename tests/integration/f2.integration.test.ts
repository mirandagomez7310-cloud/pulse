import { afterAll, beforeEach, describe, expect, inject, it, vi } from "vitest";
import { login, register } from "@/app/(auth)/actions";
import * as items from "@/app/api/v1/monitors/[id]/route";
import * as collection from "@/app/api/v1/monitors/route";
import { auth, signIn } from "@/server/auth/config";
import { registerUser } from "@/server/auth/credentials";
import { getDb } from "@/server/db/client";
import { getRedis } from "@/server/queue/redis";

const requestState = vi.hoisted(() => ({
  headers: new Headers(),
  cookies: new Map<string, string>(),
}));
vi.mock("next/headers", () => ({
  headers: async () => requestState.headers,
  cookies: async () => ({
    set: (key: string, value: string) => requestState.cookies.set(key, value),
  }),
}));

// Set the test environment before Auth.js initializes its configuration.
vi.hoisted(async () => {
  const { inject } = await import("vitest");
  Object.assign(process.env, inject("integrationEnv"));
});

const env = inject("integrationEnv");
const password = "integration-password";
const sample = { name: "Primary endpoint", url: "https://example.com/api", method: "GET", intervalSec: 60 } as const;
const base = `${env.AUTH_URL}/api/v1/monitors`;

function setRequestCookies(cookie: string) {
  requestState.headers = new Headers({ host: "localhost:3000", cookie });
}

function cookieHeader() {
  return [...requestState.cookies].map(([key, value]) => `${key}=${value}`).join("; ");
}

function form(email: string, value = password, next?: string) {
  const data = new FormData();
  data.set("email", email);
  data.set("password", value);
  if (next) data.set("next", next);
  return data;
}

async function createSession(demo = false) {
  const email = `${crypto.randomUUID()}@example.com`;
  const user = (await registerUser({ email, password }))!;
  if (demo) await getDb().user.update({ where: { id: user.id }, data: { isDemo: true } });
  requestState.cookies.clear();
  setRequestCookies("");
  await signIn("credentials", { email, password, redirect: false });
  const cookie = cookieHeader();
  setRequestCookies(cookie);
  return { ...user, cookie };
}

function request(method: string, suffix = "", body?: unknown) {
  return new Request(base + suffix, { method, body: body === undefined ? undefined : JSON.stringify(body) });
}

function context(id: string) {
  return { params: Promise.resolve({ id }) };
}

async function post(data = sample) {
  const response = await collection.POST(request("POST", "", data));
  expect(response.status).toBe(201);
  return (await response.json()).data;
}

beforeEach(async () => {
  setRequestCookies("");
  requestState.cookies.clear();
  const db = getDb();
  await db.$transaction([db.user.deleteMany(), db.verificationToken.deleteMany()]);
});

afterAll(async () => {
  await getDb().$disconnect();
  getRedis().disconnect();
});

describe("F2 integration", () => {
  it("registers, signs in with a JWT and rejects incorrect credentials and duplicate email", async () => {
    const email = `${crypto.randomUUID()}@example.com`;
    await expect(register({ error: "" }, form(email.toUpperCase()))).rejects.toThrow("NEXT_REDIRECT");
    const user = await getDb().user.findUniqueOrThrow({ where: { email } });
    setRequestCookies(cookieHeader());
    expect((await auth())?.user).toMatchObject({ id: user.id, email, isDemo: false });
    expect((await register({ error: "" }, form(email))).error).toBe("Unable to create an account with these details.");

    setRequestCookies("");
    requestState.cookies.clear();
    expect((await login({ error: "" }, form(email, "incorrect-password"))).error).toBe("Email or password is incorrect.");
    expect(await auth()).toBeNull();
    await expect(login({ error: "" }, form(email, password, "/overview?tab=1"))).rejects.toMatchObject({
      digest: expect.stringContaining("/overview?tab=1"),
    });
    setRequestCookies(cookieHeader());
    expect((await auth())?.user.id).toBe(user.id);
  });

  it("limits the sixth login attempt and normalizes the email key", async () => {
    const email = `${crypto.randomUUID()}@example.com`;
    for (let i = 0; i < 5; i++) {
      expect((await login({ error: "" }, form(email))).error).toBe("Email or password is incorrect.");
    }
    expect((await login({ error: "" }, form(email.toUpperCase()))).error).toContain("Too many attempts");
  });

  it("returns 401 JSON without a session", async () => {
    const response = await collection.GET(request("GET"));
    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({ error: { code: "UNAUTHORIZED" } });
  });

  it("creates, reads, pauses, reactivates and deletes a monitor", async () => {
    const user = await createSession();
    const monitor = await post();
    expect(monitor).toMatchObject({
      ...sample, userId: user.id, status: "PENDING", timeoutMs: 10000, expectedStatus: 200,
      latencyThresholdMs: 1000, paused: false,
    });
    const path = "/" + monitor.id;
    const ctx = context(monitor.id);
    expect((await items.GET(request("GET", path), ctx)).status).toBe(200);
    const pause = await items.PATCH(request("PATCH", path, { paused: true, name: "Renamed endpoint" }), ctx);
    expect(pause.status).toBe(200);
    expect(await pause.json()).toMatchObject({ data: { paused: true, name: "Renamed endpoint" } });
    const resume = await items.PATCH(request("PATCH", path, { paused: false }), ctx);
    expect(await resume.json()).toMatchObject({ data: { paused: false } });
    const deletion = await items.DELETE(request("DELETE", path), ctx);
    expect(deletion.status).toBe(204);
    expect(await deletion.text()).toBe("");
    expect((await items.GET(request("GET", path), ctx)).status).toBe(404);
  });

  it("returns 404 on GET, PATCH and DELETE for a different owner", async () => {
    await createSession();
    const monitor = await post();
    await createSession();
    const ctx = context(monitor.id);
    expect((await items.GET(request("GET"), ctx)).status).toBe(404);
    expect((await items.PATCH(request("PATCH", "", { paused: true }), ctx)).status).toBe(404);
    expect((await items.DELETE(request("DELETE"), ctx)).status).toBe(404);
    expect(await getDb().monitor.findUniqueOrThrow({ where: { id: monitor.id } })).toMatchObject({ paused: false });
  });

  it("allows demo reads and rejects every mutation", async () => {
    const { id } = await createSession(true);
    const monitor = await getDb().monitor.create({ data: { ...sample, userId: id } });
    const ctx = context(monitor.id);
    expect((await collection.GET(request("GET"))).status).toBe(200);
    expect((await items.GET(request("GET"), ctx)).status).toBe(200);
    expect((await collection.POST(request("POST", "", sample))).status).toBe(403);
    expect((await items.PATCH(request("PATCH", "", { paused: true }), ctx)).status).toBe(403);
    expect((await items.DELETE(request("DELETE"), ctx)).status).toBe(403);
  });

  it("combines filters, pagination and ordering within the user's monitors", async () => {
    const other = await createSession();
    await getDb().monitor.create({ data: { ...sample, name: "API Hidden", userId: other.id, status: "UP" } });
    const owner = await createSession();
    await getDb().monitor.createMany({
      data: [
        { ...sample, name: "API Beta", userId: owner.id, status: "UP" },
        { ...sample, name: "API Alpha", userId: owner.id, status: "UP" },
        { ...sample, name: "API Paused", userId: owner.id, status: "UP", paused: true },
        { ...sample, name: "API Pending", userId: owner.id },
      ],
    });
    const response = await collection.GET(request("GET", "?q=api&status=UP&paused=false&sort=name&order=asc&page=2&pageSize=1"));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      data: { items: [{ name: "API Beta" }], page: 2, pageSize: 1, total: 2 },
    });
  });

  it("returns 429 with Retry-After after 60 requests across routes", async () => {
    const user = await createSession();
    await getRedis().set(`pulse:rate:api:${user.id}`, "59", "EX", 60);
    expect((await collection.GET(request("GET"))).status).toBe(200);
    const response = await collection.POST(request("POST", "", sample));
    expect(response.status).toBe(429);
    expect(Number(response.headers.get("Retry-After"))).toBeGreaterThan(0);
    expect(await response.json()).toMatchObject({ error: { code: "RATE_LIMITED" } });
  });

  it("allows only one unresolved incident per monitor", async () => {
    const { id } = await createSession();
    const db = getDb();
    const monitor = await db.monitor.create({ data: { ...sample, userId: id } });
    const data = { monitorId: monitor.id, openedAt: new Date(), cause: "Check failed" };
    const initial = await db.incident.create({ data });
    await expect(db.incident.create({ data: { ...data, status: "INVESTIGATING" } })).rejects.toMatchObject({ code: "P2002" });
    await db.incident.update({ where: { id: initial.id }, data: { status: "RESOLVED", resolvedAt: new Date() } });
    await expect(db.incident.create({ data })).resolves.toMatchObject({ status: "OPEN" });
  });

  it("keeps reads available and closes writes and login if Redis disconnects", async () => {
    const user = await createSession();
    const redis = getRedis();
    redis.disconnect();
    try {
      expect((await collection.GET(request("GET"))).status).toBe(200);
      expect((await collection.POST(request("POST", "", sample))).status).toBe(503);
      expect((await login({ error: "" }, form(user.email))).error).toContain("temporarily unavailable");
    } finally {
      await redis.connect();
    }
  });
});
