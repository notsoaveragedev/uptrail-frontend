import { describe, expect, it } from "vitest";
import type { MaintenanceWindow } from "@/types/maintenance";
import { DAY_MS, HOUR_MS } from "./dates";
import {
  alignToWeekday,
  defaultStart,
  maintenancePhase,
  nextOccurrences,
  nextStart,
  occurrences,
  overlapping,
} from "./maintenance";
import { laneDayLabels, laneDays, laneRuns, rhythmText, upcomingLane } from "./maintenanceLane";

const monday = new Date(2026, 9, 5, 2, 0).getTime();

function windowAt(fields: Partial<MaintenanceWindow>): MaintenanceWindow {
  return {
    id: "m1",
    title: "Patch",
    description: "",
    project: "pixelcraft",
    monitorIds: ["mon_a"],
    startsAt: monday,
    endsAt: monday + HOUR_MS,
    timezone: "UTC",
    recurrence: null,
    showOnStatusPage: false,
    createdBy: "",
    createdAt: 0,
    ...fields,
  };
}

describe("occurrences", () => {
  it("returns a one-off window only when it overlaps the range", () => {
    expect(occurrences(windowAt({}), monday - DAY_MS, monday + DAY_MS)).toHaveLength(1);
    expect(occurrences(windowAt({}), monday + DAY_MS, monday + 2 * DAY_MS)).toHaveLength(0);
  });

  it("expands weekly windows on the chosen weekdays", () => {
    const weekly = windowAt({ recurrence: { freq: "weekly", weekdays: [1, 3], until: null } });
    const days = occurrences(weekly, monday, monday + 14 * DAY_MS).map((item) => new Date(item.start).getDay());
    expect(days).toEqual([1, 3, 1, 3]);
  });

  it("stops daily windows at the until date", () => {
    const daily = windowAt({ recurrence: { freq: "daily", weekdays: [], until: monday + 2 * DAY_MS } });
    expect(occurrences(daily, monday, monday + 10 * DAY_MS)).toHaveLength(3);
  });
});

describe("phases", () => {
  it("classifies active, upcoming and past windows", () => {
    expect(maintenancePhase(windowAt({}), monday + HOUR_MS / 2)).toBe("active");
    expect(maintenancePhase(windowAt({}), monday - HOUR_MS)).toBe("upcoming");
    expect(maintenancePhase(windowAt({}), monday + 2 * HOUR_MS)).toBe("past");
  });

  it("finds the next occurrence of a recurring window", () => {
    const daily = windowAt({ recurrence: { freq: "daily", weekdays: [], until: null } });
    expect(nextOccurrences(daily, monday + 2 * HOUR_MS, 1)[0].start).toBe(monday + DAY_MS);
  });
});

describe("overlapping", () => {
  it("flags another window that covers the same monitor at the same time", () => {
    const other = windowAt({ id: "m2", startsAt: monday + HOUR_MS / 2, endsAt: monday + 2 * HOUR_MS });
    expect(overlapping(windowAt({}), [other])).toEqual([other]);
    expect(overlapping(windowAt({ monitorIds: ["mon_b"] }), [other])).toEqual([]);
  });
});

describe("long-running and far-future windows", () => {
  it("keeps finding occurrences for a weekly window created long ago", () => {
    const old = windowAt({
      startsAt: monday - 600 * DAY_MS,
      endsAt: monday - 600 * DAY_MS + HOUR_MS,
      recurrence: { freq: "weekly", weekdays: [1], until: null },
    });
    expect(maintenancePhase(old, monday + 2 * HOUR_MS)).toBe("upcoming");
    expect(nextOccurrences(old, monday + 2 * HOUR_MS, 1)[0].start).toBe(monday + 7 * DAY_MS);
  });

  it("treats a one-off window months away as upcoming", () => {
    const later = windowAt({ startsAt: monday + 200 * DAY_MS, endsAt: monday + 200 * DAY_MS + HOUR_MS });
    expect(maintenancePhase(later, monday)).toBe("upcoming");
  });
});

describe("overlaps of repeating windows", () => {
  const nightly = windowAt({ recurrence: { freq: "daily", weekdays: [], until: null } });
  const friday = windowAt({ id: "m2", startsAt: monday + 4 * DAY_MS, endsAt: monday + 4 * DAY_MS + HOUR_MS });

  it("finds a clash on a later run", () => {
    expect(overlapping(nightly, [friday])).toEqual([friday]);
  });

  it("marks only the clashing run on the lane", () => {
    const runs = laneRuns(nightly, [friday], upcomingLane(monday));
    expect(runs).toHaveLength(14);
    expect(runs.flatMap((run, index) => (run.isClash ? [index] : []))).toEqual([4]);
  });
});

describe("dates people see", () => {
  it("moves a weekly start to the first chosen weekday and keeps the length", () => {
    const aligned = alignToWeekday(monday, monday + HOUR_MS, [3]);
    expect(aligned).toEqual({ startsAt: monday + 2 * DAY_MS, endsAt: monday + 2 * DAY_MS + HOUR_MS });
    expect(alignToWeekday(monday, monday + HOUR_MS, []).startsAt).toBe(monday);
  });

  it("shows the last run of a finished repeating window", () => {
    const done = windowAt({ recurrence: { freq: "daily", weekdays: [], until: monday + 2 * DAY_MS } });
    expect(nextStart(done, monday + 20 * DAY_MS)).toBe(monday + 2 * DAY_MS);
  });

  it("never suggests a start in the past", () => {
    expect(defaultStart(Date.now())).toBeGreaterThanOrEqual(Date.now());
  });

  it("draws one column per day and labels every second one", () => {
    const lane = upcomingLane(monday);
    expect(laneDays(lane)).toHaveLength(14);
    expect(laneDayLabels(lane, monday).map(({ label }) => label)).toEqual(["Today", "7", "9", "11", "13", "15", "17"]);
  });

  it("describes the rhythm in words", () => {
    const daily = windowAt({ recurrence: { freq: "daily", weekdays: [], until: null } });
    expect(rhythmText(daily, monday - HOUR_MS)).toBe("14 runs in 14 days, next in 1h 0m");
    expect(rhythmText(windowAt({}), monday + 1)).toBe("One run, running now");
  });
});
