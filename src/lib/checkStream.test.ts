import { describe, expect, it } from "vitest";
import type { Monitor } from "@/types/monitor";
import { checksBetween, countByRegion, findCheckAt, STREAM_WINDOW_MS, streamX, tickHeight } from "./checkStream";

const monitor = {
  id: "mon_a",
  name: "Checkout API",
  status: "down",
  intervalSec: 30,
  latencyMs: 200,
  regions: [
    { code: "BOM", status: "down" },
    { code: "IAD", status: "up" },
  ],
} as Monitor;

describe("checksBetween", () => {
  it("runs each monitor once per interval in every region", () => {
    const checks = checksBetween([monitor], 1, 120_000);
    expect(countByRegion(checks, "BOM")).toEqual({ total: 4, failed: 4 });
    expect(countByRegion(checks, "IAD")).toEqual({ total: 4, failed: 0 });
  });

  it("gives the same checks for the same time", () => {
    expect(checksBetween([monitor], 5000, 90_000)).toEqual(checksBetween([monitor], 5000, 90_000));
  });

  it("skips paused monitors", () => {
    expect(checksBetween([{ ...monitor, status: "paused" }], 0, 120_000)).toEqual([]);
  });
});

describe("drawing helpers", () => {
  it("moves a check from the right edge to the left edge over the window", () => {
    expect(streamX(1000, 1000, 600)).toBe(600);
    expect(streamX(1000, 1000 + STREAM_WINDOW_MS, 600)).toBe(0);
  });

  it("keeps fast checks visible and caps slow ones", () => {
    expect(tickHeight(1)).toBeGreaterThan(0.1);
    expect(tickHeight(10_000)).toBe(1);
  });

  it("finds the nearest check, or nothing when the pointer is far away", () => {
    const [check] = checksBetween([monitor], 0, 30_000);
    const x = streamX(check.at, 30_000, 600);
    expect(findCheckAt([check], x + 3, 30_000, 600)).toBe(check);
    expect(findCheckAt([check], x + 40, 30_000, 600)).toBeNull();
  });
});
