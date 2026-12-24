import type { MaintenancePhase, MaintenanceWindow } from "@/types/maintenance";
import { addDays, startOfDay } from "./dates";
import { formatDateTime, formatDay, formatElapsed, plural } from "./format";
import type { TimeWindow } from "./incidentLane";
import { currentOccurrence, maintenancePhase, occurrences, overlapping, shownOccurrence } from "./maintenance";

export const LANE_DAYS = 14;

const PAST_LANE_DAYS = 30;

export type LaneRun = { start: number; end: number; isClash: boolean };

export function upcomingLane(from: number): TimeWindow {
  const start = startOfDay(from);
  return { start, end: addDays(start, LANE_DAYS) };
}

export function maintenanceLane(phase: MaintenancePhase, now: number): TimeWindow {
  return phase === "past" ? { start: addDays(startOfDay(now), 1 - PAST_LANE_DAYS), end: now } : upcomingLane(now);
}

export function laneDays({ start, end }: TimeWindow) {
  const days: number[] = [];
  for (let day = start; day < end; day = addDays(day, 1)) days.push(day);
  return days;
}

export function laneDayLabels(lane: TimeWindow, now: number) {
  const days = laneDays(lane);
  const step = days.length > LANE_DAYS ? 5 : 2;
  const shown = days.filter((_, index) => index % step === 0);
  return shown.map((day, index) => {
    const isNewMonth = index === 0 || new Date(day).getMonth() !== new Date(shown[index - 1]).getMonth();
    const label = isNewMonth ? formatDay(day) : String(new Date(day).getDate());
    return { day, label: day === startOfDay(now) ? "Today" : label };
  });
}

export function laneRuns(
  entry: MaintenanceWindow,
  clashes: MaintenanceWindow[],
  { start, end }: TimeWindow,
): LaneRun[] {
  return occurrences(entry, start, end).map((run) => ({
    start: run.start,
    end: run.end,
    isClash: clashes.some((other) => occurrences(other, run.start, run.end, 1).length > 0),
  }));
}

export function clashesFor(entry: MaintenanceWindow, windows: MaintenanceWindow[], now: number) {
  return maintenancePhase(entry, now) === "past" ? [] : overlapping(entry, windows, now);
}

export function rhythmText(entry: MaintenanceWindow, now: number) {
  const { start } = shownOccurrence(entry, now);
  if (maintenancePhase(entry, now) === "past") return `Last ran ${formatDateTime(start)}`;

  const count = occurrences(entry, now, upcomingLane(now).end).length;
  const next = currentOccurrence(entry, now) ? "running now" : `next in ${formatElapsed(start - now)}`;
  return entry.recurrence ? `${plural(count, "run")} in ${LANE_DAYS} days, ${next}` : `One run, ${next}`;
}
