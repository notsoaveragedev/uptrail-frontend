import { useQuery } from "@tanstack/react-query";
import { Button } from "antd";
import { LuWrench } from "react-icons/lu";
import { Link, useParams } from "react-router";
import { monitorsQuery } from "@/api/monitors";
import { StatusIcon } from "@/components/monitors/StatusIcon";
import { formatElapsed, formatTime, plural } from "@/lib/format";
import { lanePercent } from "@/lib/incidentLane";
import { currentOccurrence } from "@/lib/maintenance";
import { projectLabel } from "@/lib/monitors";
import { paths } from "@/lib/paths";
import { STATUS_LABELS } from "@/lib/status";
import type { MaintenanceWindow } from "@/types/maintenance";
import type { Monitor } from "@/types/monitor";
import { useMaintenanceActions } from "./useMaintenanceActions";

export function ActiveMaintenance({ entry, now }: { entry: MaintenanceWindow; now: number }) {
  const { orgSlug = "" } = useParams();
  const { data: monitors = [] } = useQuery(monitorsQuery(orgSlug));
  const actions = useMaintenanceActions();
  const run = currentOccurrence(entry, now);
  if (!run) return null;

  const silenced = monitors.filter((monitor) => entry.monitorIds.includes(monitor.id));

  return (
    <section
      aria-label={`${entry.title}, in progress`}
      className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-8 gap-y-4 border-b border-line px-4 py-3.5 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)_auto]"
    >
      <div className="flex min-w-0 flex-col gap-1">
        <p className="flex items-center gap-1.5 text-xs text-maintenance">
          <LuWrench aria-hidden className="size-3.5" />
          <span className="font-medium">In progress</span>
          <span className="text-muted">{projectLabel(entry.project)}</span>
        </p>
        <h2 className="truncate text-md font-medium text-ink">{entry.title}</h2>
        <SilencedMonitors monitors={silenced} orgSlug={orgSlug} />
      </div>
      <Progress start={run.start} end={run.end} now={now} />
      {entry.recurrence ? (
        <p className="text-xs text-muted">Ends on its own at {formatTime(run.end)}</p>
      ) : (
        <Button className="max-md:w-full" onClick={() => actions.endNow(entry)}>
          End now
        </Button>
      )}
    </section>
  );
}

function SilencedMonitors({ monitors, orgSlug }: { monitors: Monitor[]; orgSlug: string }) {
  const downCount = monitors.filter((monitor) => monitor.status === "down").length;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
      <span>Alerts paused for</span>
      {monitors.map((monitor) => (
        <span key={monitor.id} className="flex items-center gap-1.5">
          <StatusIcon status={monitor.status} className="size-3.5" />
          <Link to={paths.monitor(orgSlug, monitor.id)} className="text-ink hover:text-ink hover:underline">
            {monitor.name}
          </Link>
          {STATUS_LABELS[monitor.status].toLowerCase()}
        </span>
      ))}
      {downCount > 0 && (
        <span className="text-down">{plural(downCount, "monitor")} down. Ending now lets alerts fire.</span>
      )}
    </div>
  );
}

function Progress({ start, end, now }: { start: number; end: number; now: number }) {
  const elapsed = `${lanePercent(now, { start, end })}%`;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between font-mono text-xs text-muted">
        <span>{formatTime(start)}</span>
        <span className="font-sans">
          Ends in <span className="font-mono font-medium text-ink">{formatElapsed(end - now)}</span>
        </span>
        <span>{formatTime(end)}</span>
      </div>
      <div aria-hidden className="relative h-2 bg-maintenance-soft">
        <span className="absolute inset-y-0 left-0 bg-maintenance" style={{ width: elapsed }} />
        <span className="absolute -inset-y-1 w-px bg-ink" style={{ left: elapsed }} />
      </div>
    </div>
  );
}
