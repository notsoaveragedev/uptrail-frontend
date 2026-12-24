import { EVENT_ICONS, EVENT_TONE, INCIDENT_STATUS_ICONS } from "@/lib/incidentIcons";
import type { TimelineEntry } from "@/types/incident";

export function TimelineIcon({ entry, className }: { entry: TimelineEntry; className: string }) {
  const { event, status } = entry;
  const Icon = event === "status_changed" && status ? INCIDENT_STATUS_ICONS[status] : EVENT_ICONS[event];
  return <Icon aria-hidden className={`${className} ${EVENT_TONE[event]}`} />;
}
