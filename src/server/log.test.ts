import { afterEach, describe, expect, it, vi } from "vitest";
import { log } from "./log";

afterEach(() => vi.restoreAllMocks());

describe("log", () => {
  it("redacts nested sensitive fields regardless of case", () => {
    const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
    log.warn("request failed", {
      account: { PASSWORD: "hidden", AccessToken: "hidden", name: "Pulse" },
      requests: [{ Authorization: "hidden", cookie: "hidden", secret: "hidden" }],
    });
    expect(JSON.parse(String(write.mock.calls[0]?.[0]))).toMatchObject({
      level: "warn",
      msg: "request failed",
      account: { PASSWORD: "[REDACTED]", AccessToken: "[REDACTED]", name: "Pulse" },
      requests: [{ Authorization: "[REDACTED]", cookie: "[REDACTED]", secret: "[REDACTED]" }],
    });
  });

  it("writes one JSON line per call to stdout", () => {
    const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
    log.info("line one\nline two");
    expect(write).toHaveBeenCalledOnce();
    const line = String(write.mock.calls[0]?.[0]);
    expect(line).toMatch(/^[^\r\n]+\n$/);
    expect(JSON.parse(line)).toMatchObject({ level: "info", msg: "line one\nline two" });
  });
});
