import { expect, it } from "vitest";
import { addCheck, initialChecks, latencyRatio } from "./checkDial";

it("puts the newest check first and keeps one full turn of checks", () => {
  const before = initialChecks();
  const after = addCheck(before, ["BOM"]);
  expect(after[0]).toEqual({ id: before[0].id + 1, failing: ["BOM"] });
  expect(after).toHaveLength(before.length);
});

it("keeps every spoke inside its ring", () => {
  for (let id = 0; id < 500; id++) {
    expect(latencyRatio(id, id % 3)).toBeGreaterThan(0.4);
    expect(latencyRatio(id, id % 3)).toBeLessThanOrEqual(1);
  }
});
