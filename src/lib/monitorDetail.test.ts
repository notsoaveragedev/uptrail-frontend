import { expect, it } from "vitest";
import { averagePhases, hourTotal, nextCheckIn } from "./monitorDetail";

const hour = (ttfb: number) => ({
  hour: "10:00",
  phases: { dns: 10, connect: 20, tls: 30, ttfb, download: 40 },
});

it("counts down to the next check and starts again after each one", () => {
  expect(nextCheckIn(1000, 60_000, 11_000)).toBe(50_000);
  expect(nextCheckIn(1000, 60_000, 61_000)).toBe(60_000);
  expect(nextCheckIn(1000, 60_000, 131_000)).toBe(50_000);
});

it("places each timing phase after the one before it", () => {
  const phases = averagePhases([hour(100), hour(200)]);
  expect(phases.map((phase) => phase.ms)).toEqual([10, 20, 30, 150, 40]);
  expect(phases.map((phase) => phase.start)).toEqual([0, 10, 30, 60, 210]);
  expect(hourTotal(hour(100))).toBe(200);
});
