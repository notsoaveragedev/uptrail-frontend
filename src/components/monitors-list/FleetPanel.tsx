import { StatusIcon } from "@/components/monitors/StatusIcon";
import { countBy } from "@/lib/list";
import { STATUS_LABELS, STATUSES } from "@/lib/status";
import type { Monitor, MonitorStatus } from "@/types/monitor";
import { FleetSkyline } from "./FleetSkyline";

type FleetPanelProps = {
  monitors: Monitor[];
  visibleIds: Set<string>;
  selectedStatuses: MonitorStatus[];
  onToggleStatus: (status: MonitorStatus) => void;
};

export function FleetPanel({ monitors, visibleIds, selectedStatuses, onToggleStatus }: FleetPanelProps) {
  const counts = countBy(monitors, (monitor) => monitor.status);

  return (
    <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line xl:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
      <div role="group" aria-label="Filter by status" className="grid grid-cols-2 gap-px sm:grid-cols-4">
        {STATUSES.map((status) => {
          const isActive = selectedStatuses.includes(status);
          return (
            <button
              key={status}
              type="button"
              aria-pressed={isActive}
              onClick={() => onToggleStatus(status)}
              className={`flex cursor-pointer flex-col justify-between gap-2 px-4 py-3.5 text-left -outline-offset-2 transition-colors ${isActive ? "bg-hover" : "bg-card hover:bg-panel"}`}
            >
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted">
                <StatusIcon status={status} className="size-3.5" />
                {STATUS_LABELS[status]}
              </span>
              <span className="display text-display">{counts[status] ?? 0}</span>
            </button>
          );
        })}
      </div>
      <FleetSkyline monitors={monitors} visibleIds={visibleIds} />
    </div>
  );
}
