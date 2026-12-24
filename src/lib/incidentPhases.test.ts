import { describe, expect, it } from "vitest";
import { applyIncidentChange } from "@/api/incidents";
import { ALERT_EVENTS } from "@/mocks/alerts";
import { INCIDENTS } from "@/mocks/incidents";
import { MONITORS } from "@/mocks/monitors";
import type { Incident, IncidentStatus } from "@/types/incident";
import { DAY_MS, HOUR_MS, MINUTE_MS } from "./dates";
import { laneLatency, lanePins, laneTicks, latencyPath } from "./incidentLane";
import {
  incidentPhases,
  phaseTotals,
  responseScale,
  responseSummary,
  responseText,
  scaleTicks,
} from "./incidentPhases";

function incident(patch: Partial<Incident>, statuses: [IncidentStatus, number][] = []): Incident {
  return {
    ...INCIDENTS[0],
    startedAt: 0,
    acknowledgedAt: null,
    resolvedAt: null,
    timeline: statuses.map(([status, at]) => ({
      id: `${status}-${at}`,
      kind: "update",
      event: "status_changed",
      status,
      message: null,
      isPublic: false,
      author: null,
      at,
    })),
    ...patch,
  };
}

const names = (item: Incident, now: number) => incidentPhases(item, now).map(({ phase, end }) => [phase, end]);

describe("incidentPhases", () => {
  it("is all waiting until someone acknowledges", () => {
    expect(names(incident({}), 100)).toEqual([["waiting", 100]]);
  });

  it("splits investigating at the acknowledgement", () => {
    const item = incident({ acknowledgedAt: 10, resolvedAt: 90, status: "resolved" }, [
      ["resolved", 90],
      ["monitoring", 60],
      ["identified", 30],
    ]);
    expect(names(item, 500)).toEqual([
      ["waiting", 10],
      ["investigating", 30],
      ["identified", 60],
      ["monitoring", 90],
    ]);
  });

  it("keeps the resolved gap when an incident is reopened", () => {
    const item = incident({ acknowledgedAt: 10 }, [
      ["resolved", 40],
      ["investigating", 70],
    ]);
    expect(names(item, 100)).toEqual([
      ["waiting", 10],
      ["investigating", 40],
      ["resolved", 70],
      ["investigating", 100],
    ]);
    expect(phaseTotals(incidentPhases(item, 100)).investigating).toBe(60);
  });
});

describe("summary", () => {
  it("shares add up to 1 and the scale is at least two hours", () => {
    const { shares, count } = responseSummary(INCIDENTS, Date.now());
    expect(count).toBe(30);
    expect(shares.reduce((sum, { share }) => sum + share, 0)).toBeCloseTo(1);
    expect(responseScale([], 0)).toBe(2 * HOUR_MS);
    expect(responseScale([incident({})], 2.5 * HOUR_MS)).toBe(3 * HOUR_MS);
    expect(responseScale([incident({})], 9 * DAY_MS)).toBe(8 * HOUR_MS);
    expect(scaleTicks(2 * HOUR_MS)).toHaveLength(5);
  });

  it("describes a response in words", () => {
    const item = incident({ acknowledgedAt: 4 * MINUTE_MS, resolvedAt: 93 * MINUTE_MS }, [
      ["identified", 10 * MINUTE_MS],
    ]);
    expect(responseText(item, 0)).toBe("acknowledged 4m, identified 10m, resolved 1h 33m");
  });
});

describe("incident lane", () => {
  const window = { start: 0, end: 100 };

  it("merges pins that are too close together", () => {
    const { timeline } = incident({}, [
      ["monitoring", 50],
      ["identified", 12],
      ["investigating", 10],
    ]);
    expect(lanePins(timeline, window, 5).map(({ percent, entries }) => [percent, entries.length])).toEqual([
      [10, 2],
      [50, 1],
    ]);
  });

  it("breaks the line where checks failed", () => {
    const points = [
      { at: 0, ms: 50 },
      { at: 25, ms: null },
      { at: 50, ms: 100 },
    ];
    expect(latencyPath(points, window, 100)).toBe("M0.00 50.00M50.00 0.00");
  });

  it("keeps points still while the window moves", () => {
    const at = 1_000 * MINUTE_MS;
    const live = incident({ startedAt: at });
    const read = (now: number) => laneLatency(MONITORS[0], live, { start: at - 5 * MINUTE_MS, end: now }, now);
    expect(read(at + 10 * MINUTE_MS + 5_000).slice(0, 5)).toEqual(read(at + 10 * MINUTE_MS).slice(0, 5));
  });

  it("uses round tick steps", () => {
    expect(laneTicks({ start: 0, end: 60 * MINUTE_MS }, 6)[1]).toBe(10 * MINUTE_MS);
  });
});

describe("updates", () => {
  const update = (status: IncidentStatus) => ({ type: "update" as const, status, message: "x", isPublic: false });
  const resolved = incident({ status: "resolved", resolvedAt: 90 });

  it("keeps the resolve time when a resolved incident gets a note", () => {
    expect(applyIncidentChange(resolved, update("resolved")).resolvedAt).toBe(90);
  });

  it("counts moving an incident forward as acknowledging it", () => {
    const next = applyIncidentChange(incident({}), update("identified"));
    expect(next.acknowledgedAt).toBe(next.updatedAt);
    expect(applyIncidentChange(incident({}), update("investigating")).acknowledgedAt).toBeNull();
  });

  it("clears the resolve time when the status goes back to open", () => {
    expect(applyIncidentChange(resolved, update("monitoring")).resolvedAt).toBeNull();
  });
});

describe("mock data", () => {
  it("numbers incidents in date order and moves through phases in order", () => {
    const starts = INCIDENTS.toSorted((a, b) => a.number - b.number).map((item) => item.startedAt);
    expect(starts).toEqual(starts.toSorted((a, b) => a - b));
    for (const item of INCIDENTS.filter(({ status }) => status === "resolved")) {
      expect(incidentPhases(item, Date.now()).map(({ phase }) => phase)).toEqual([
        "waiting",
        "investigating",
        "identified",
        "monitoring",
      ]);
    }
  });

  it("links alerts only to incidents they belong to", () => {
    const monthAgo = Date.now() - 29 * DAY_MS;
    for (const item of INCIDENTS.filter(({ source, startedAt }) => source === "auto" && startedAt > monthAgo)) {
      expect(ALERT_EVENTS.some(({ id, incidentId }) => incidentId === item.id || item.alertEventIds.includes(id))).toBe(
        true,
      );
    }
    for (const event of ALERT_EVENTS.filter(({ incidentId }) => incidentId)) {
      const match = INCIDENTS.find(({ id }) => id === event.incidentId);
      expect(match?.monitorIds).toContain(event.monitorId);
      expect(event.firedAt).toBeGreaterThanOrEqual(match!.startedAt);
    }
  });
});
