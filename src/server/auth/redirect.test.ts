import { expect, it } from "vitest";
import { safeNext } from "./redirect";

it("preserves an internal path, search and hash", () => {
  expect(safeNext("/overview?q=internal%20api#monitor")).toBe("/overview?q=internal%20api#monitor");
});

it.each([undefined, 42, "https://external.example", "//external.example", "/\\external.example", "/\n/external.example", "/a/..//external.example"])(
  "uses the overview for an unsafe redirect (%s)",
  (value) => expect(safeNext(value)).toBe("/overview"),
);
