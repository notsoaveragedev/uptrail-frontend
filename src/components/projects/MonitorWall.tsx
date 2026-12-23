import { Link, useParams } from "react-router";
import { MonitorLatency } from "@/components/monitors/MonitorLatency";
import { StatusIcon } from "@/components/monitors/StatusIcon";
import { Card } from "@/components/ui/Card";
import { paths } from "@/lib/paths";
import { worstFirst } from "@/lib/projects";
import { STATUS_FILL, STATUS_LABELS } from "@/lib/status";
import type { Monitor } from "@/types/monitor";

const MAX_TILES = 24;

type MonitorWallProps = { monitors: Monitor[]; projectSlug: string };

export function MonitorWall({ monitors, projectSlug }: MonitorWallProps) {
  const { orgSlug = "" } = useParams();
  const visible = monitors.toSorted(worstFirst).slice(0, MAX_TILES);

  return (
    <Card
      title="Every monitor"
      meta={visible.length < monitors.length ? `${visible.length} of ${monitors.length}` : monitors.length}
      extra={<Link to={paths.project(orgSlug, projectSlug, "monitors")}>Manage monitors</Link>}
      className="overflow-hidden"
    >
      <ul className="-mr-px -mb-px grid border-t border-line sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visible.map((monitor) => (
          <MonitorTile key={monitor.id} monitor={monitor} path={paths.monitor(orgSlug, monitor.id)} />
        ))}
      </ul>
    </Card>
  );
}

function MonitorTile({ monitor, path }: { monitor: Monitor; path: string }) {
  return (
    <li className="border-r border-b border-line">
      <Link
        to={path}
        className={`flex h-full flex-col gap-3 px-4 py-3.5 text-ink transition-colors hover:bg-panel hover:text-ink ${monitor.status === "down" ? "bg-down-soft" : ""}`}
      >
        <span className="flex items-center gap-2">
          <StatusIcon status={monitor.status} />
          <span className="sr-only">{STATUS_LABELS[monitor.status]}</span>
          <span className="min-w-0 flex-1 truncate font-medium">{monitor.name}</span>
          <MonitorLatency ms={monitor.latencyMs} status={monitor.status} className="text-xs" />
        </span>
        <span aria-hidden className="flex h-4 gap-0.5">
          {monitor.checks.map((status, index) => (
            <span key={index} className={`flex-1 rounded-xs ${STATUS_FILL[status]}`} />
          ))}
        </span>
      </Link>
    </li>
  );
}
