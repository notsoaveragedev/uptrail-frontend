import { describe, expect, it } from "vitest";
import { ALERT_EVENTS, ALERT_RULES } from "@/mocks/alerts";
import type { AlertEvent, AlertRule } from "@/types/alerts";
import {
  deliveryTrail,
  firingCounts,
  lastDays,
  median,
  nextEscalation,
  responseOf,
  responseSummary,
} from "./alertStats";
import { DAY_MS, MINUTE_MS } from "./dates";

const NOW = new Date(2026, 5, 15, 12).getTime();

function event(patch: Partial<AlertEvent>): AlertEvent {
  return {
    id: "evt",
    ruleId: "rule",
    monitorId: null,
    status: "resolved",
    valueSnapshot: {},
    deliveries: [],
    acknowledgedBy: null,
    acknowledgedAt: null,
    incidentId: null,
    firedAt: NOW,
    resolvedAt: null,
    ...patch,
  };
}

const delivery = (at: number, escalationStep = 0) => ({ channelId: "ch", at, ok: true, error: null, escalationStep });

describe("firingCounts", () => {
  it("counts alerts per day and ignores older ones", () => {
    const events = [event({}), event({ firedAt: NOW - DAY_MS }), event({ firedAt: NOW - 9 * DAY_MS }), event({})];
    expect(firingCounts(events, lastDays(NOW, 3))).toEqual([0, 1, 2]);
  });
});

describe("nextEscalation", () => {
  const rule = {
    escalation: [
      { afterMinutes: 10, channelIds: ["a"] },
      { afterMinutes: 20, channelIds: ["b"] },
    ],
  } as AlertRule;

  it("returns the first step that was not sent", () => {
    expect(nextEscalation(rule, event({ deliveries: [delivery(NOW)] }))?.channelIds).toEqual(["a"]);
    expect(nextEscalation(rule, event({ deliveries: [delivery(NOW, 1)] }))).toEqual({
      at: NOW + 20 * MINUTE_MS,
      channelIds: ["b"],
    });
  });

  it("stops once acknowledged or out of steps", () => {
    expect(nextEscalation(rule, event({ acknowledgedAt: NOW }))).toBeNull();
    expect(nextEscalation(rule, event({ deliveries: [delivery(NOW, 2)] }))).toBeNull();
  });
});

describe("response times", () => {
  it("never waits longer than the alert lasted", () => {
    const late = event({ resolvedAt: NOW + 1000, acknowledgedAt: NOW + 5000 });
    expect(responseOf(late, NOW)).toEqual({ durationMs: 1000, waitedMs: 1000 });
  });

  it("summarises acknowledged and unacknowledged alerts", () => {
    const events = [event({ acknowledgedAt: NOW + 2000 }), event({ acknowledgedAt: NOW + 4000 }), event({})];
    expect(responseSummary(events)).toEqual({ total: 3, medianMs: 3000, unacknowledged: 1 });
    expect(median([])).toBeNull();
  });
});

describe("deliveryTrail", () => {
  it("keeps the latest 30, oldest first", () => {
    const events = Array.from({ length: 40 }, (_, index) => event({ deliveries: [delivery(NOW - index)] }));
    const trail = deliveryTrail(events, "ch");
    expect(trail).toHaveLength(30);
    expect(trail.at(-1)?.at).toBe(NOW);
  });
});

describe("mock data", () => {
  it("is consistent", () => {
    for (const item of ALERT_EVENTS) {
      if (item.acknowledgedAt && item.resolvedAt) expect(item.acknowledgedAt).toBeLessThan(item.resolvedAt);
      for (const sent of item.deliveries) expect(sent.ok).toBe(sent.error === null);
    }
    expect(ALERT_RULES.filter((rule) => rule.state === "pending").every((rule) => rule.forSeconds > 0)).toBe(true);
  });
});
