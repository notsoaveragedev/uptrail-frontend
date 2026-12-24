import type { Incident, TimelineEntry } from "@/types/incident";
import type { Monitor } from "@/types/monitor";
import { MINUTE_MS } from "./dates";
import { isIncidentOpen } from "./incidents";

export type TimeWindow = { start: number; end: number };

export function lanePercent(at: number, { start, end }: TimeWindow) {
  return ((at - start) / (end - start)) * 100;
}

const MIN_LEAD_MS = 5 * MINUTE_MS;

export function laneWindow(incident: Incident, now: number): TimeWindow {
  const end = incident.resolvedAt ?? now;
  const span = Math.max(end - incident.startedAt, MINUTE_MS);
  return { start: incident.startedAt - Math.max(span * 0.15, MIN_LEAD_MS), end: end + span * 0.1 };
}

const MAX_LANE_POINTS = 90;

export type LatencyPoint = { at: number; ms: number | null };

export function laneLatency(monitor: Monitor, incident: Incident, { start, end }: TimeWindow, now: number) {
  const intervalMs = monitor.intervalSec * 1000;
  const step = intervalMs * Math.ceil((end - start) / intervalMs / MAX_LANE_POINTS);
  const history = monitor.latencyHistory.length ? monitor.latencyHistory : [monitor.latencyMs ?? 300];
  const isDownNow = isIncidentOpen(incident) && monitor.status === "down";
  const points: LatencyPoint[] = [];

  for (let tick = Math.ceil(start / step); tick * step <= Math.min(end, now); tick++) {
    const at = tick * step;
    const isDuring = at >= incident.startedAt && at < (incident.resolvedAt ?? Infinity);
    const base = history[tick % history.length];
    points.push({ at, ms: isDuring && isDownNow ? null : Math.round(base * (isDuring ? 3.2 : 1.7)) });
  }
  return points;
}

export function latencyPath(points: LatencyPoint[], { start, end }: TimeWindow, maxMs: number) {
  return points
    .map(({ at, ms }, index) => {
      if (ms === null) return "";
      const isNewLine = index === 0 || points[index - 1].ms === null;
      const x = ((at - start) / (end - start)) * 100;
      const y = 100 - (ms / maxMs) * 100;
      return `${isNewLine ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join("");
}

export function nearestPoint(points: LatencyPoint[], at: number) {
  return points.reduce<LatencyPoint | null>(
    (best, point) => (best && Math.abs(best.at - at) <= Math.abs(point.at - at) ? best : point),
    null,
  );
}

const TICK_STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 240, 720, 1440].map((minutes) => minutes * MINUTE_MS);

export function laneTicks({ start, end }: TimeWindow, maxTicks: number) {
  const step = TICK_STEPS.find((candidate) => (end - start) / candidate <= maxTicks) ?? (end - start) / maxTicks;
  const ticks: number[] = [];
  for (let at = Math.ceil(start / step) * step; at < end; at += step) ticks.push(at);
  return ticks;
}

export type LanePin = { percent: number; entries: TimelineEntry[] };

export function lanePins(timeline: TimelineEntry[], window: TimeWindow, minGapPercent: number): LanePin[] {
  const pins: LanePin[] = [];
  for (const entry of timeline.toSorted((a, b) => a.at - b.at)) {
    const percent = lanePercent(entry.at, window);
    const last = pins.at(-1);
    if (last && percent - last.percent < minGapPercent) last.entries.push(entry);
    else pins.push({ percent, entries: [entry] });
  }
  return pins;
}
