import { DAY_MS, HOUR_MS, startOfDay } from "@/lib/dates";
import { currentOccurrence, nextOccurrences } from "@/lib/maintenance";
import { allComponents, averageUptime, overallStatus } from "@/lib/publicStatus";
import type { Incident } from "@/types/incident";
import type { MaintenanceWindow } from "@/types/maintenance";
import type { Monitor } from "@/types/monitor";
import type {
  ComponentStatus,
  PublicIncident,
  ScheduledMaintenance,
  SnapshotComponent,
  SnapshotDay,
  StatusComponentConfig,
  StatusPage,
  StatusSnapshot,
} from "@/types/statusPage";
import { maintenanceStore } from "./settingsStore";

const RULER_DAYS = 90;
const MAINTENANCE_AHEAD_DAYS = 14;
const DOWNTIME_WEIGHT = { critical: 1, major: 0.1, minor: 0.1 };

function publicUpdates(incident: Incident) {
  return incident.timeline.flatMap(({ id, isPublic, kind, status, message, at }) =>
    isPublic && kind === "update" && status && message ? [{ id, status, message, at }] : [],
  );
}

function toPublicIncident(incident: Incident, names: Map<string, string>): PublicIncident {
  return {
    id: incident.id,
    title: incident.title,
    severity: incident.severity,
    status: incident.status,
    components: incident.monitorIds.flatMap((id) => names.get(id) ?? []),
    startedAt: incident.startedAt,
    resolvedAt: incident.resolvedAt,
    updates: publicUpdates(incident),
  };
}

function overlapMs(incident: Incident, start: number, end: number) {
  return Math.max(0, Math.min(incident.resolvedAt ?? end, end) - Math.max(incident.startedAt, start));
}

function buildDays(monitor: Monitor, incidents: Incident[], now: number): SnapshotDay[] {
  const own = incidents.filter((incident) => incident.monitorIds.includes(monitor.id));
  return Array.from({ length: RULER_DAYS }, (_, index) => {
    const date = startOfDay(startOfDay(now) - (RULER_DAYS - 1 - index) * DAY_MS + DAY_MS / 2);
    const end = Math.min(date + DAY_MS, now);
    const during = own.filter((incident) => overlapMs(incident, date, end) > 0);
    const downMs = during.reduce(
      (sum, incident) => sum + overlapMs(incident, date, end) * DOWNTIME_WEIGHT[incident.severity],
      0,
    );
    const isPausedToday = monitor.status === "paused" && index === RULER_DAYS - 1;
    const hasHistory = monitor.uptime30d !== null;
    const uptime = Math.max(0, 100 - (downMs / Math.max(end - date, HOUR_MS)) * 100);
    return {
      date,
      uptime: isPausedToday || !hasHistory ? null : uptime,
      incidentIds: during.filter((incident) => publicUpdates(incident).length > 0).map((incident) => incident.id),
    };
  });
}

function componentStatus(monitor: Monitor, underMaintenance: Set<string>): ComponentStatus {
  return underMaintenance.has(monitor.id) ? "maintenance" : monitor.status;
}

function scheduledMaintenance(windows: MaintenanceWindow[], names: Map<string, string>, now: number) {
  return windows
    .flatMap((entry): ScheduledMaintenance[] => {
      const occurrence = currentOccurrence(entry, now) ?? nextOccurrences(entry, now, 1)[0];
      if (!occurrence || occurrence.start - now > MAINTENANCE_AHEAD_DAYS * DAY_MS) return [];
      return [
        {
          id: entry.id,
          title: entry.title,
          components: entry.monitorIds.flatMap((id) => names.get(id) ?? []),
          startsAt: occurrence.start,
          endsAt: occurrence.end,
        },
      ];
    })
    .sort((a, b) => a.startsAt - b.startsAt);
}

export function buildStatusSnapshot(
  page: StatusPage,
  monitors: Monitor[],
  incidents: Incident[],
  now = Date.now(),
): StatusSnapshot {
  const byId = new Map(monitors.map((monitor) => [monitor.id, monitor]));
  const names = new Map(
    page.groups.flatMap((group) =>
      group.components.map((item) => [
        item.monitorId,
        item.displayName.trim() || byId.get(item.monitorId)?.name || "Component",
      ]),
    ),
  );
  const related = incidents.filter((incident) => incident.monitorIds.some((id) => names.has(id)));
  const publicWindows = maintenanceStore
    .list()
    .filter((entry) => entry.showOnStatusPage && entry.monitorIds.some((id) => names.has(id)));
  const underMaintenance = new Set(
    publicWindows.filter((entry) => currentOccurrence(entry, now)).flatMap((entry) => entry.monitorIds),
  );

  function toComponent(item: StatusComponentConfig): SnapshotComponent[] {
    const monitor = byId.get(item.monitorId);
    if (!monitor) return [];
    const days = buildDays(monitor, related, now);
    return [
      {
        id: monitor.id,
        name: names.get(monitor.id)!,
        status: componentStatus(monitor, underMaintenance),
        uptime: averageUptime(days.slice(-page.options.historyDays)),
        days,
        latency: item.showChart && page.options.showResponseTimes ? monitor.latencyHistory : null,
      },
    ];
  }

  const groups = page.groups
    .map((group) => ({ id: group.id, name: group.name, components: group.components.flatMap(toComponent) }))
    .filter((group) => group.components.length > 0);
  const historyStart = now - page.options.historyDays * DAY_MS;
  const shared = related.filter((incident) => publicUpdates(incident).length > 0);
  const activeIncidents = shared
    .filter((incident) => incident.status !== "resolved")
    .map((incident) => toPublicIncident(incident, names));

  return {
    slug: page.slug,
    title: page.title,
    description: page.description,
    logoUrl: page.logoUrl,
    theme: page.theme,
    overall: overallStatus(
      allComponents({ groups }).map((item) => item.status),
      activeIncidents.length > 0,
    ),
    groups,
    activeIncidents,
    maintenance: scheduledMaintenance(publicWindows, names, now),
    history: shared
      .filter((incident) => incident.status === "resolved" && incident.startedAt >= historyStart)
      .map((incident) => toPublicIncident(incident, names)),
    options: page.options,
    generatedAt: now,
  };
}
