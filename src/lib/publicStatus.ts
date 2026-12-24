import { palettes } from "@/theme/palette";
import type {
  ComponentStatus,
  OverallStatus,
  PublicIncident,
  ScheduledMaintenance,
  SnapshotComponent,
  SnapshotDay,
  StatusSnapshot,
  StatusTheme,
} from "@/types/statusPage";
import { DAY_MS, startOfDay } from "./dates";
import { formatDay, plural } from "./format";
import { PHASE_FILL, type PhaseSegment } from "./incidentPhases";
import { INCIDENT_STATUS_LABELS } from "./incidents";
import { uptimeStatus, type Tone } from "./status";

export const HISTORY_PAGE_DAYS = 14;
export const MOBILE_STRIP_DAYS = 30;
export const DESKTOP_STRIP_DAYS = 90;
export const FLASH_MS = 1200;
export const POLL_MS = 30_000;
export const BACKOFF_MS = 120_000;

export const DEFAULT_STATUS_THEME: StatusTheme = {
  primary: palettes.light.accent,
  background: palettes.light.canvas,
  text: palettes.light.ink,
  mode: "auto",
};

export const COMPONENT_STATUS_LABELS: Record<ComponentStatus, string> = {
  up: "Working",
  degraded: "Degraded",
  down: "Down",
  paused: "Not monitored",
  maintenance: "Maintenance",
};

export const COMPONENT_STATUS_TONE: Record<ComponentStatus, Tone> = {
  up: "up",
  degraded: "degraded",
  down: "down",
  paused: "paused",
  maintenance: "info",
};

const SEVERITY_RANK: Record<ComponentStatus, number> = { down: 0, degraded: 1, maintenance: 2, up: 3, paused: 4 };

export function worstStatus(components: SnapshotComponent[]): ComponentStatus {
  const statuses = components.map((item) => item.status);
  return statuses.toSorted((a, b) => SEVERITY_RANK[a] - SEVERITY_RANK[b])[0] ?? "up";
}

export function allComponents(snapshot: Pick<StatusSnapshot, "groups">) {
  return snapshot.groups.flatMap((group) => group.components);
}

export function overallStatus(statuses: ComponentStatus[], hasOpenIncident: boolean): OverallStatus {
  const monitored = statuses.filter((status) => status !== "paused");
  const downCount = monitored.filter((status) => status === "down").length;
  if (downCount > 0) return downCount * 2 >= monitored.length ? "major_outage" : "partial_outage";
  if (monitored.includes("degraded")) return "degraded";
  if (hasOpenIncident) return "incident";
  if (monitored.includes("maintenance")) return "maintenance";
  return statuses.length > 0 && monitored.length === 0 ? "paused" : "operational";
}

function subject(components: SnapshotComponent[]) {
  const names = components.map((item) => item.name);
  return names.length > 2 ? `${names.length} components are` : `${names.join(" and ")} ${names[1] ? "are" : "is"}`;
}

export function headline(snapshot: StatusSnapshot) {
  const monitored = allComponents(snapshot).filter((item) => item.status !== "paused");
  if (snapshot.overall === "paused") return "Live status is paused.";
  if (snapshot.overall === "operational") return "Everything is working.";
  if (snapshot.overall === "incident") {
    const count = snapshot.activeIncidents.length;
    return `Everything is responding. ${count === 1 ? "One incident is" : `${count} incidents are`} still open.`;
  }
  const withStatus = (status: ComponentStatus) => monitored.filter((item) => item.status === status);
  const problems = [
    { components: withStatus("down"), text: "down" },
    { components: withStatus("degraded"), text: "degraded" },
    { components: withStatus("maintenance"), text: "under maintenance" },
  ].filter(({ components }) => components.length > 0);
  const sentences = problems.map(({ components, text }) => `${subject(components)} ${text}.`);
  if (problems.length === 1 && withStatus("up").length > 0) sentences.push("Everything else is working.");
  return sentences.join(" ");
}

export function averageUptime(days: SnapshotDay[]) {
  const known = days.flatMap((day) => (day.uptime === null ? [] : [day.uptime]));
  return known.length ? known.reduce((sum, value) => sum + value, 0) / known.length : null;
}

export function snapshotDays(snapshot: StatusSnapshot): SnapshotDay[] {
  const components = allComponents(snapshot);
  return (components[0]?.days ?? []).map((day, index) => {
    const uptimes = components.flatMap((item) => item.days[index]?.uptime ?? []);
    return {
      date: day.date,
      uptime: uptimes.length ? Math.min(...uptimes) : null,
      incidentIds: [...new Set(components.flatMap((item) => item.days[index]?.incidentIds ?? []))],
    };
  });
}

export function snapshotUptime(snapshot: StatusSnapshot, dayCount: number) {
  return averageUptime(allComponents(snapshot).flatMap((item) => item.days.slice(-dayCount)));
}

export function dayStatus(day: SnapshotDay) {
  const status = uptimeStatus(day.uptime);
  return status === "up" && day.incidentIds.length > 0 ? "degraded" : status;
}

export function allIncidents(snapshot: StatusSnapshot) {
  return [...snapshot.activeIncidents, ...snapshot.history];
}

export function dayIncidentText(day: SnapshotDay, incidents: PublicIncident[]) {
  if (day.uptime === null && day.incidentIds.length === 0) return "Not monitored";
  const titles = day.incidentIds.flatMap((id) => incidents.find((incident) => incident.id === id)?.title ?? []);
  if (titles.length === 0) return "No incidents";
  return titles.length === 1 ? titles[0] : `${plural(titles.length, "incident")}: ${titles.join(", ")}`;
}

export type HistoryEntry =
  { kind: "incidents"; date: number; incidents: PublicIncident[] } | { kind: "quiet"; from: number; to: number };

export function historyEntries(history: PublicIncident[], dayCount: number, now: number) {
  const entries: HistoryEntry[] = [];
  for (let index = 0; index < dayCount; index++) {
    const date = startOfDay(startOfDay(now) - index * DAY_MS + DAY_MS / 2);
    const incidents = history
      .filter((incident) => startOfDay(incident.startedAt) === date)
      .sort((a, b) => b.startedAt - a.startedAt);
    const last = entries.at(-1);
    if (incidents.length > 0) entries.push({ kind: "incidents", date, incidents });
    else if (last?.kind === "quiet") last.from = date;
    else entries.push({ kind: "quiet", from: date, to: date });
  }
  return entries;
}

export function quietRangeText({ from, to }: { from: number; to: number }) {
  if (from === to) return formatDay(to);
  const isSameMonth = new Date(from).getMonth() === new Date(to).getMonth();
  return `${formatDay(from)} to ${isSameMonth ? new Date(to).getDate() : formatDay(to)}`;
}

export function daysToReveal(incident: PublicIncident, now: number) {
  return Math.round((startOfDay(now) - startOfDay(incident.startedAt)) / DAY_MS) + 1;
}

export function incidentAnchorId(incidentId: string) {
  return `incident-${incidentId}`;
}

export function updatesOldestFirst(incident: PublicIncident) {
  return incident.updates.toSorted((a, b) => a.at - b.at);
}

export function latestUpdate(incident: PublicIncident) {
  return updatesOldestFirst(incident).at(-1) ?? null;
}

export const PUBLIC_PHASES = ["investigating", "identified", "monitoring"] as const;

export const PUBLIC_PHASE_FILL = { ...PHASE_FILL, monitoring: "bg-maintenance/40" };

export function publicPhases(incident: PublicIncident, now: number): PhaseSegment[] {
  const end = incident.resolvedAt ?? now;
  const changes: Pick<PhaseSegment, "phase" | "start">[] = [{ phase: "investigating", start: incident.startedAt }];
  for (const { status, at } of updatesOldestFirst(incident)) {
    if (status !== changes.at(-1)!.phase) changes.push({ phase: status, start: at });
  }
  return changes
    .map((change, index) => ({ ...change, end: Math.min(changes[index + 1]?.start ?? end, end) }))
    .filter((segment) => segment.end > segment.start && segment.phase !== "resolved");
}

export function isMaintenanceActive(item: ScheduledMaintenance, now: number) {
  return item.startsAt <= now && item.endsAt > now;
}

export function findIncident(snapshot: StatusSnapshot, incidentId: string) {
  return allIncidents(snapshot).find((incident) => incident.id === incidentId) ?? null;
}

export function isNotFoundError(error: unknown) {
  return error instanceof Response && error.status === 404;
}

export function changedComponentIds(previous: StatusSnapshot, next: StatusSnapshot) {
  const before = new Map(allComponents(previous).map((item) => [item.id, item.status]));
  return new Set(
    allComponents(next)
      .filter((item) => before.get(item.id) !== item.status)
      .map((item) => item.id),
  );
}

function newUpdates(previous: StatusSnapshot, next: StatusSnapshot) {
  const seen = new Set(allIncidents(previous).flatMap((incident) => incident.updates.map((update) => update.id)));
  return allIncidents(next).flatMap((incident) =>
    incident.updates
      .filter((update) => !seen.has(update.id))
      .map((update) => `${incident.title}: ${INCIDENT_STATUS_LABELS[update.status]}.`),
  );
}

export function changeAnnouncement(previous: StatusSnapshot, next: StatusSnapshot) {
  const updates = newUpdates(previous, next);
  const nextHeadline = headline(next);
  if (nextHeadline !== headline(previous)) updates.unshift(nextHeadline);
  return updates.join(" ");
}

export type PreviewState = "live" | "working" | "outage";

export function withPreviewState(snapshot: StatusSnapshot, state: PreviewState): StatusSnapshot {
  if (state === "live") return snapshot;
  const failingId = state === "outage" ? allComponents(snapshot)[0]?.id : null;
  const groups = snapshot.groups.map((group) => ({
    ...group,
    components: group.components.map((item) => ({
      ...item,
      status: item.id === failingId ? ("down" as const) : ("up" as const),
    })),
  }));
  const statuses = allComponents({ groups }).map((item) => item.status);
  return { ...snapshot, groups, activeIncidents: [], maintenance: [], overall: overallStatus(statuses, false) };
}
