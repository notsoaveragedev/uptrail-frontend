import type { AlertDelivery, AlertEvent, AlertRule } from "@/types/alerts";
import { addDays, MINUTE_MS, startOfDay } from "./dates";

export const FIRING_DAYS = 30;
export const TRAIL_LENGTH = 30;

export function lastDays(now: number, length = FIRING_DAYS) {
  const today = startOfDay(now);
  return Array.from({ length }, (_, index) => addDays(today, index - length + 1));
}

export function firingCounts(events: AlertEvent[], days: number[]) {
  const counts = new Map(days.map((day) => [day, 0]));
  for (const event of events) {
    const day = startOfDay(event.firedAt);
    if (counts.has(day)) counts.set(day, counts.get(day)! + 1);
  }
  return days.map((day) => counts.get(day)!);
}

export function openEventFor(events: AlertEvent[], ruleId: string) {
  return events.find((event) => event.ruleId === ruleId && event.status === "firing");
}

export function nextEscalation(rule: AlertRule, event: AlertEvent) {
  if (event.acknowledgedAt !== null || event.resolvedAt !== null) return null;
  const sentSteps = Math.max(0, ...event.deliveries.map((delivery) => delivery.escalationStep));
  const step = rule.escalation[sentSteps];
  return step ? { at: event.firedAt + step.afterMinutes * MINUTE_MS, channelIds: step.channelIds } : null;
}

export function responseOf(event: AlertEvent, now: number) {
  const durationMs = (event.resolvedAt ?? now) - event.firedAt;
  const waitedMs = event.acknowledgedAt === null ? durationMs : event.acknowledgedAt - event.firedAt;
  return { durationMs, waitedMs: Math.min(waitedMs, durationMs) };
}

export function median(values: number[]) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export function responseSummary(events: AlertEvent[]) {
  const waits = events.flatMap((event) =>
    event.acknowledgedAt === null ? [] : [Math.max(0, event.acknowledgedAt - event.firedAt)],
  );
  return { total: events.length, medianMs: median(waits), unacknowledged: events.length - waits.length };
}

export function needsAcknowledgement(event: AlertEvent) {
  return event.status === "firing" && event.acknowledgedBy === null;
}

export function deliveryTrail(events: AlertEvent[], channelId: string): AlertDelivery[] {
  return events
    .flatMap((event) => event.deliveries)
    .filter((delivery) => delivery.channelId === channelId)
    .sort((a, b) => a.at - b.at)
    .slice(-TRAIL_LENGTH);
}
