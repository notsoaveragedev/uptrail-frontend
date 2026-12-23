import { STATUS_FILL } from "@/lib/status";
import type { MonitorStatus } from "@/types/monitor";

export function FleetGrid({ statuses }: { statuses: MonitorStatus[] }) {
  return (
    <span aria-hidden className="grid grid-flow-col grid-rows-4 gap-0.75">
      {statuses.map((status, index) => (
        <span key={index} className={`size-1.75 rounded-xs ${STATUS_FILL[status]}`} />
      ))}
    </span>
  );
}
