import { describe, expect, it } from "vitest";
import { INCIDENTS } from "@/mocks/incidents";
import { MONITORS } from "@/mocks/monitors";
import { STATUS_PAGES } from "@/mocks/statusPages";
import { buildStatusSnapshot } from "@/mocks/statusSnapshot";
import type { ComponentStatus, PublicIncident, StatusSnapshot } from "@/types/statusPage";
import { DAY_MS, MINUTE_MS } from "./dates";
import {
  allComponents,
  changeAnnouncement,
  changedComponentIds,
  headline,
  historyEntries,
  overallStatus,
  publicPhases,
  quietRangeText,
  snapshotDays,
} from "./publicStatus";
import { cnameName } from "./statusPages";

const NOW = Date.now();
const page = STATUS_PAGES[0];
const live = buildStatusSnapshot(page, MONITORS, INCIDENTS, NOW);

function snapshotWith(statuses: ComponentStatus[], openIncidents = 0): StatusSnapshot {
  const names = ["Checkout", "Cart", "Search", "Website"];
  return {
    ...live,
    overall: overallStatus(statuses, openIncidents > 0),
    activeIncidents: Array.from({ length: openIncidents }, () => live.activeIncidents[0]),
    groups: [
      {
        id: "g",
        name: "All",
        components: statuses.map((status, index) => ({
          ...allComponents(live)[0],
          id: names[index],
          name: names[index],
          status,
        })),
      },
    ],
  };
}

describe("headline", () => {
  it.each<[ComponentStatus[], number, string]>([
    [["up", "up"], 0, "Everything is working."],
    [["down", "up", "up"], 1, "Checkout is down. Everything else is working."],
    [["down", "down", "up"], 0, "Checkout and Cart are down. Everything else is working."],
    [["down", "down", "down"], 0, "3 components are down."],
    [["down", "maintenance", "up"], 0, "Checkout is down. Cart is under maintenance."],
    [["maintenance", "up"], 0, "Checkout is under maintenance. Everything else is working."],
    [["up", "up"], 1, "Everything is responding. One incident is still open."],
    [["paused", "up"], 0, "Everything is working."],
    [["paused", "paused"], 0, "Live status is paused."],
  ])("reads %j with %i open incidents", (statuses, openIncidents, text) => {
    expect(headline(snapshotWith(statuses, openIncidents))).toBe(text);
  });
});

describe("overallStatus", () => {
  it("leaves paused components out of the outage share", () => {
    expect(overallStatus(["down", "up", "up"], false)).toBe("partial_outage");
    expect(overallStatus(["down", "up", "paused", "paused"], false)).toBe("major_outage");
  });
});

describe("buildStatusSnapshot", () => {
  it("shows a paused monitor as not monitored, never as maintenance", () => {
    const monitors = MONITORS.map((monitor) =>
      monitor.id === "mon_storefront" ? { ...monitor, status: "paused" as const } : monitor,
    );
    const snapshot = buildStatusSnapshot(page, monitors, INCIDENTS, NOW);
    const component = allComponents(snapshot).find((item) => item.id === "mon_storefront")!;
    expect(component.status).toBe("paused");
    expect(component.days.at(-1)!.uptime).toBeNull();
  });

  it("explains every bad day with an incident", () => {
    const badDays = snapshotDays(live).filter((day) => day.uptime !== null && day.uptime < 99.9);
    expect(badDays.length).toBeGreaterThan(0);
    expect(badDays.every((day) => day.incidentIds.length > 0)).toBe(true);
  });

  it("falls back to the monitor name when the public name is empty", () => {
    const unnamed = {
      ...page,
      groups: [{ id: "g", name: "", components: [{ monitorId: "mon_checkout", displayName: " ", showChart: false }] }],
    };
    expect(allComponents(buildStatusSnapshot(unnamed, MONITORS, INCIDENTS, NOW))[0].name).toBe("Checkout API");
  });

  it("keeps incidents without a public update off the page", () => {
    const hidden = INCIDENTS.map((incident) => ({
      ...incident,
      timeline: incident.timeline.map((entry) => ({ ...entry, isPublic: false })),
    }));
    const snapshot = buildStatusSnapshot(page, MONITORS, hidden, NOW);
    expect(snapshot.activeIncidents).toEqual([]);
    expect(snapshot.history).toEqual([]);
  });
});

describe("history", () => {
  const incident: PublicIncident = { ...live.activeIncidents[0], startedAt: NOW - 3 * DAY_MS };

  it("merges quiet days between incidents", () => {
    const entries = historyEntries([incident], 7, NOW);
    expect(entries.map((entry) => entry.kind)).toEqual(["quiet", "incidents", "quiet"]);
  });

  it("writes short ranges", () => {
    const day = (month: number, date: number) => new Date(2026, month, date).getTime();
    expect(quietRangeText({ from: day(11, 21), to: day(11, 23) })).toBe("Dec 21 to 23");
    expect(quietRangeText({ from: day(10, 28), to: day(11, 2) })).toBe("Nov 28 to Dec 2");
    expect(quietRangeText({ from: day(11, 2), to: day(11, 2) })).toBe("Dec 2");
  });
});

describe("publicPhases", () => {
  it("splits an incident at each public status change", () => {
    const at = (minutes: number) => minutes * MINUTE_MS;
    const update = (status: PublicIncident["status"], minutes: number) => ({
      id: status,
      status,
      message: "",
      at: at(minutes),
    });
    const incident = {
      ...live.activeIncidents[0],
      startedAt: 0,
      resolvedAt: at(30),
      updates: [update("resolved", 30), update("identified", 10), update("investigating", 1)],
    };
    expect(publicPhases(incident, at(60))).toEqual([
      { phase: "investigating", start: 0, end: at(10) },
      { phase: "identified", start: at(10), end: at(30) },
    ]);
  });
});

describe("live changes", () => {
  it("announces a new update even when no component changed", () => {
    const [incident] = live.activeIncidents;
    const next = {
      ...live,
      activeIncidents: [
        {
          ...incident,
          updates: [...incident.updates, { id: "new", status: "identified", message: "Found it.", at: NOW }],
        },
      ],
    } as StatusSnapshot;
    expect(changedComponentIds(live, next).size).toBe(0);
    expect(changeAnnouncement(live, next)).toBe(`${incident.title}: Identified.`);
  });
});

describe("cnameName", () => {
  it.each([
    ["status.acme.com", "status"],
    ["status.eu.acme.com", "status.eu"],
    ["status.acme.co.uk", "status"],
    ["", "status"],
  ])("reads the record name from %s", (host, name) => {
    expect(cnameName(host)).toBe(name);
  });
});
