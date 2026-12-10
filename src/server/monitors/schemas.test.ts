import { expect, it } from "vitest";
import { createMonitorSchema, listMonitorsSchema, updateMonitorSchema } from "./schemas";

const valid = {
  name: "Status",
  url: "https://example.com/status",
  method: "HEAD",
  intervalSec: 30,
  timeoutMs: 1000,
  expectedStatus: 100,
  latencyThresholdMs: 1,
};

it("accepts the bounds for a monitor", () => {
  expect(createMonitorSchema.parse(valid)).toEqual(valid);
  expect(createMonitorSchema.safeParse({
    ...valid, name: "x".repeat(80), intervalSec: 3600, timeoutMs: 30000, expectedStatus: 599,
  }).success).toBe(true);
});

it.each([
  { name: " " }, { name: "x".repeat(81) }, { intervalSec: 29 }, { intervalSec: 3601 },
  { timeoutMs: 999 }, { timeoutMs: 30001 }, { expectedStatus: 99 }, { expectedStatus: 600 },
  { url: "ftp://example.com" }, { url: "https://user:pass@example.com/" },
  { url: "https://example.com/" + "x".repeat(2048) }, { latencyThresholdMs: 0 }, { method: "PUT" },
])("rejects invalid monitor fields %j", (invalid) => {
  expect(createMonitorSchema.safeParse({ ...valid, ...invalid }).success).toBe(false);
});

it("accepts a partial update but rejects an empty update and ownership changes", () => {
  expect(updateMonitorSchema.parse({ paused: false })).toEqual({ paused: false });
  expect(updateMonitorSchema.safeParse({}).success).toBe(false);
  expect(updateMonitorSchema.safeParse({ userId: "other", paused: true }).success).toBe(false);
});

it("parses boolean filters and enforces the page size limit", () => {
  expect(listMonitorsSchema.parse({ paused: "false", page: "2", pageSize: "50" })).toMatchObject({
    paused: false, page: 2, pageSize: 50,
  });
  expect(listMonitorsSchema.safeParse({ paused: "1" }).success).toBe(false);
  expect(listMonitorsSchema.safeParse({ pageSize: "51" }).success).toBe(false);
});
