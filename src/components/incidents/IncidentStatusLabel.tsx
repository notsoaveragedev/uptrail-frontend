import { INCIDENT_STATUS_ICONS } from "@/lib/incidentIcons";
import { INCIDENT_STATUS_LABELS, INCIDENT_STATUS_TONE } from "@/lib/incidents";
import { TONE_TEXT } from "@/lib/status";
import type { IncidentStatus } from "@/types/incident";

export function IncidentStatusLabel({ status }: { status: IncidentStatus }) {
  const Icon = INCIDENT_STATUS_ICONS[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap ${TONE_TEXT[INCIDENT_STATUS_TONE[status]]}`}
    >
      <Icon aria-hidden className="size-3.5" />
      {INCIDENT_STATUS_LABELS[status]}
    </span>
  );
}
