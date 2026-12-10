import { describe, expect, it } from "vitest";
import { byUrgency, demoMonitors } from "./demo-monitors";

describe("byUrgency", () => {
  it("orders worst state first and unseen changes before seen ones", () => {
    const base = demoMonitors[0];
    if (!base) throw new Error("demo fixture is empty");
    const list = [
      { ...base, id: "p", state: "paused" as const, changedUnseen: false },
      { ...base, id: "u", state: "up" as const, changedUnseen: false },
      { ...base, id: "uc", state: "up" as const, changedUnseen: true },
      { ...base, id: "g", state: "degraded" as const, changedUnseen: false },
      { ...base, id: "d", state: "down" as const, changedUnseen: false },
    ];
    expect(list.sort(byUrgency).map((m) => m.id)).toEqual(["d", "g", "uc", "u", "p"]);
  });
});
