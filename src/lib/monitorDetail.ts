import type { DetailTab, IncidentState, TimingHour } from "@/types/monitorDetail";
import { TIMING_PHASES } from "./timing";

export const DETAIL_TABS: DetailTab[] = ["overview", "checks", "incidents", "alerts", "settings"];

export const INCIDENT_STATE_TONE: Record<IncidentState, string> = {
  Investigating: "text-down",
  Identified: "text-degraded",
  Monitoring: "text-muted",
  Resolved: "text-up",
};

export function nextCheckIn(lastCheckedAt: number, intervalMs: number, now: number) {
  const elapsed = Math.max(0, now - lastCheckedAt);
  return intervalMs - (elapsed % intervalMs);
}

export function averagePhases(timing: TimingHour[]) {
  let start = 0;
  return TIMING_PHASES.map((phase) => {
    const ms = Math.round(timing.reduce((sum, hour) => sum + hour.phases[phase.key], 0) / timing.length);
    const segment = { ...phase, ms, start };
    start += ms;
    return segment;
  });
}

export function hourTotal(hour: TimingHour) {
  return TIMING_PHASES.reduce((sum, phase) => sum + hour.phases[phase.key], 0);
}
