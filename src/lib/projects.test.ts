import { describe, expect, it } from "vitest";
import { MONITORS } from "@/mocks/monitors";
import { averageHistory, projectHealth, worstFirst } from "./projects";

const base = MONITORS[0];
const up = { ...base, name: "B", project: "shop", status: "up" as const, latencyMs: 100, latencyHistory: [100, 200] };
const paused = { ...up, name: "A", status: "paused" as const, latencyMs: null, uptime30d: null, latencyHistory: [900] };
const down = { ...up, name: "C", status: "down" as const, latencyMs: 300, latencyHistory: [300, 400] };

describe("projectHealth", () => {
  it("averages only the monitors that have data", () => {
    const health = projectHealth("shop", [up, paused, down], []);
    expect(health.avgLatencyMs).toBe(200);
    expect(health.worst).toBe("down");
    expect(health.counts).toMatchObject({ up: 1, paused: 1, down: 1 });
  });

  it("has no averages without monitors", () => {
    expect(projectHealth("empty", [up], [])).toMatchObject({
      total: 0,
      worst: null,
      uptime30d: null,
      avgLatencyMs: null,
    });
  });
});

it("averages latency history point by point and skips paused monitors", () => {
  expect(averageHistory([up, paused, down])).toEqual([200, 300]);
  expect(averageHistory([paused])).toEqual([]);
});

it("sorts the worst status first", () => {
  expect([up, paused, down].sort(worstFirst).map((monitor) => monitor.name)).toEqual(["C", "A", "B"]);
});
