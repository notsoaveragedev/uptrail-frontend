import { Link, useParams } from "react-router";
import { displayUrl, formatInterval, projectLabel } from "@/lib/monitors";
import { paths } from "@/lib/paths";
import { STATUS_FILL, STATUS_LABELS } from "@/lib/status";
import type { Monitor } from "@/types/monitor";
import { MonitorLatency } from "./MonitorLatency";
import { StatusIcon } from "./StatusIcon";
import { UptimeValue } from "./UptimeValue";

type MonitorTilesProps = { monitors: Monitor[]; hasDetails?: boolean };

export function MonitorTiles({ monitors, hasDetails = false }: MonitorTilesProps) {
  return (
    <ul className="-mr-px -mb-px grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {monitors.map((monitor) => (
        <MonitorTile key={monitor.id} monitor={monitor} hasDetails={hasDetails} />
      ))}
    </ul>
  );
}

function MonitorTile({ monitor, hasDetails }: { monitor: Monitor; hasDetails: boolean }) {
  const { orgSlug = "" } = useParams();

  return (
    <li className="min-w-0 border-r border-b border-line">
      <Link
        to={paths.monitor(orgSlug, monitor.id)}
        className={`flex h-full flex-col gap-3 px-4 py-3.5 text-ink transition-colors hover:text-ink ${monitor.status === "down" ? "bg-down-soft" : "hover:bg-panel"}`}
      >
        <span className="flex flex-col gap-0.5">
          <span className="flex items-center gap-2">
            <StatusIcon status={monitor.status} />
            <span className="sr-only">{STATUS_LABELS[monitor.status]}</span>
            <span className="min-w-0 flex-1 truncate font-medium">{monitor.name}</span>
            <MonitorLatency ms={monitor.latencyMs} status={monitor.status} className="text-xs" />
          </span>
          {hasDetails && <span className="truncate pl-6 font-mono text-xs text-muted">{displayUrl(monitor.url)}</span>}
        </span>
        <span aria-hidden className="flex h-4 gap-0.5">
          {monitor.checks.map((status, index) => (
            <span key={index} className={`flex-1 rounded-xs ${STATUS_FILL[status]}`} />
          ))}
        </span>
        {hasDetails && (
          <span className="flex justify-between gap-3 text-xs text-muted">
            <span className="truncate">
              {projectLabel(monitor.project)}, every {formatInterval(monitor.intervalSec)}
            </span>
            <span className="shrink-0">
              <UptimeValue value={monitor.uptime30d} /> 30d
            </span>
          </span>
        )}
      </Link>
    </li>
  );
}
