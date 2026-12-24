import { Tooltip } from "antd";
import { TimeAgo } from "@/components/monitors/TimeAgo";
import { formatDateTime, formatTime } from "@/lib/format";
import { isIncidentOpen } from "@/lib/incidents";
import type { Incident } from "@/types/incident";

export function IncidentWhen({ incident }: { incident: Incident }) {
  return (
    <Tooltip title={`Started ${formatDateTime(incident.startedAt)}`}>
      <span className="text-xs whitespace-nowrap text-muted">
        {isIncidentOpen(incident) ? (
          `since ${formatTime(incident.startedAt)}`
        ) : (
          <TimeAgo timestamp={incident.startedAt} intervalMs={60_000} />
        )}
      </span>
    </Tooltip>
  );
}
