import type { RegionCode } from "@/types/monitor";

export const HOLD_STEP = 3;
export const INCIDENT_STEP = 4;
export const ESCALATED_STEP = 5;
export const ACKNOWLEDGED_STEP = 6;
export const RESOLVED_STEP = 7;
export const SETTLED_STEP = ACKNOWLEDGED_STEP;

export const ALERT_STEP_MS = [1800, 1300, 1300, 2600, 2100, 1900, 2400, 2800];

export type DemoRegion = { code: RegionCode; city: string; ms: number; failsAt: number | null };

export const DEMO_REGIONS: DemoRegion[] = [
  { code: "BOM", city: "Mumbai", ms: 118, failsAt: 1 },
  { code: "FRA", city: "Frankfurt", ms: 204, failsAt: 2 },
  { code: "IAD", city: "Virginia", ms: 241, failsAt: null },
];

export function isRegionDown({ failsAt }: DemoRegion, step: number) {
  return failsAt !== null && step >= failsAt && step < RESOLVED_STEP;
}

export const PIPELINE_STAGES = [
  { title: "Schedule", steps: [0] },
  { title: "Check", steps: [0, 1] },
  { title: "Agree", steps: [2] },
  { title: "Decide", steps: [HOLD_STEP] },
  { title: "Notify", steps: [INCIDENT_STEP, ESCALATED_STEP, ACKNOWLEDGED_STEP, RESOLVED_STEP] },
];

export type LogTone = "plain" | "down" | "degraded" | "up";

export type LogEvent = { step: number; time: string; source: string; event: string; detail: string; tone: LogTone };

const log = (
  step: number,
  time: string,
  source: string,
  event: string,
  detail: string,
  tone: LogTone = "plain",
): LogEvent => ({ step, time, source, event, detail, tone });

const LOG: LogEvent[] = [
  log(0, "14:02:07.012", "scheduler", "job.dispatched", "chk_81f2 to BOM, FRA, IAD"),
  log(1, "14:02:07.130", "worker.bom", "check.failed", "503 in 118 ms", "down"),
  log(2, "14:02:07.216", "worker.fra", "check.failed", "503 in 204 ms", "down"),
  log(2, "14:02:07.253", "worker.iad", "check.passed", "200 in 241 ms", "up"),
  log(2, "14:02:07.255", "quorum", "quorum.reached", "2 of 3 regions agree", "degraded"),
  log(HOLD_STEP, "14:02:07.256", "rules", "hold.started", "waiting 30s before alerting", "degraded"),
  log(INCIDENT_STEP, "14:02:37.260", "incidents", "incident.opened", "#142 Checkout API is down", "down"),
  log(INCIDENT_STEP, "14:02:37.904", "notifier", "email.sent", "on-call"),
  log(ESCALATED_STEP, "14:12:37.910", "notifier", "slack.sent", "#ops, no reply for 10m"),
  log(ACKNOWLEDGED_STEP, "14:12:52.480", "incidents", "incident.acknowledged", "by Priya"),
  log(RESOLVED_STEP, "14:16:07.301", "incidents", "incident.resolved", "all 3 regions pass, down 14m", "up"),
];

const VISIBLE_EVENTS = 6;

export function visibleLog(step: number) {
  return LOG.filter((item) => item.step <= step).slice(-VISIBLE_EVENTS);
}
