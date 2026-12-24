import type { Incident, IncidentStatus } from "@/types/incident";
import { median } from "./alertStats";
import { DAY_MS, HOUR_MS } from "./dates";
import { formatSpanShort } from "./incidents";

export type IncidentPhase = "waiting" | "investigating" | "identified" | "monitoring";

export type PhaseSegment = { phase: IncidentPhase | "resolved"; start: number; end: number };

export const INCIDENT_PHASES: IncidentPhase[] = ["waiting", "investigating", "identified", "monitoring"];

export const PHASE_LABELS: Record<PhaseSegment["phase"], string> = {
  waiting: "Waiting",
  investigating: "Investigating",
  identified: "Fixing",
  monitoring: "Monitoring",
  resolved: "Resolved",
};

export const PHASE_FILL: Record<PhaseSegment["phase"], string> = {
  waiting: "bg-down",
  investigating: "bg-down/40",
  identified: "bg-degraded/60",
  monitoring: "bg-accent/35",
  resolved: "bg-transparent",
};

function statusChanges(incident: Incident) {
  const changes: { status: IncidentStatus; at: number }[] = [{ status: "investigating", at: incident.startedAt }];
  for (const { status, at } of incident.timeline.toSorted((a, b) => a.at - b.at)) {
    if (status && status !== changes.at(-1)!.status) changes.push({ status, at });
  }
  return changes;
}

function splitAtAcknowledgement(segment: PhaseSegment, acknowledgedAt: number | null): PhaseSegment[] {
  const { start, end } = segment;
  if (acknowledgedAt === null || acknowledgedAt >= end) return [{ ...segment, phase: "waiting" }];
  if (acknowledgedAt <= start) return [segment];
  return [
    { phase: "waiting", start, end: acknowledgedAt },
    { ...segment, start: acknowledgedAt },
  ];
}

export function incidentPhases(incident: Incident, now: number): PhaseSegment[] {
  const end = incident.resolvedAt ?? now;
  const changes = statusChanges(incident);
  return changes
    .map(({ status, at }, index) => ({ phase: status, start: at, end: Math.min(changes[index + 1]?.at ?? end, end) }))
    .filter((segment) => segment.end > segment.start)
    .flatMap((segment) =>
      segment.phase === "investigating" ? splitAtAcknowledgement(segment, incident.acknowledgedAt) : [segment],
    );
}

export function phaseTotals(segments: PhaseSegment[]) {
  const totals = { waiting: 0, investigating: 0, identified: 0, monitoring: 0, resolved: 0 };
  for (const { phase, start, end } of segments) totals[phase] += end - start;
  return totals;
}

export const SUMMARY_DAYS = 90;

export function responseSummary(incidents: Incident[], now: number) {
  const resolved = incidents.filter(
    (incident) => incident.resolvedAt !== null && incident.startedAt >= now - SUMMARY_DAYS * DAY_MS,
  );
  const totals = phaseTotals(resolved.flatMap((incident) => incidentPhases(incident, now)));
  const totalMs = INCIDENT_PHASES.reduce((sum, phase) => sum + totals[phase], 0);

  return {
    count: resolved.length,
    acknowledgeMs: median(
      resolved.flatMap((incident) => (incident.acknowledgedAt ? [incident.acknowledgedAt - incident.startedAt] : [])),
    ),
    resolveMs: median(resolved.map((incident) => incident.resolvedAt! - incident.startedAt)),
    shares: INCIDENT_PHASES.map((phase) => ({ phase, share: totalMs ? totals[phase] / totalMs : 0 })),
  };
}

const MAX_SCALE_HOURS = 8;

export function responseScale(incidents: Incident[], now: number) {
  const longest = Math.max(0, ...incidents.map((incident) => (incident.resolvedAt ?? now) - incident.startedAt));
  return Math.min(Math.max(2, Math.ceil(longest / HOUR_MS)), MAX_SCALE_HOURS) * HOUR_MS;
}

export function scaleTicks(scaleMs: number) {
  const step = scaleMs <= 2 * HOUR_MS ? HOUR_MS / 2 : Math.ceil(scaleMs / HOUR_MS / 4) * HOUR_MS;
  return Array.from({ length: Math.floor(scaleMs / step) + 1 }, (_, index) => index * step);
}

export function responseText(incident: Incident, now: number) {
  const { startedAt, acknowledgedAt, resolvedAt } = incident;
  const identified = incidentPhases(incident, now).find(({ phase }) => phase === "identified");
  const parts = [
    acknowledgedAt ? `acknowledged ${formatSpanShort(acknowledgedAt - startedAt)}` : "not acknowledged",
    identified && `identified ${formatSpanShort(identified.start - startedAt)}`,
    resolvedAt ? `resolved ${formatSpanShort(resolvedAt - startedAt)}` : `open for ${formatSpanShort(now - startedAt)}`,
  ];
  return parts.filter(Boolean).join(", ");
}

export type PhaseStep = { phase: IncidentPhase; ms: number; startedAt: number | null; author: string | null };

export function phaseSteps(incident: Incident, now: number): PhaseStep[] {
  const segments = incidentPhases(incident, now);
  const totals = phaseTotals(segments);
  return INCIDENT_PHASES.map((phase) => {
    const startedAt = segments.find((segment) => segment.phase === phase)?.start ?? null;
    const author = incident.timeline.find((entry) => entry.at === startedAt)?.author ?? null;
    return { phase, ms: totals[phase], startedAt, author };
  });
}
