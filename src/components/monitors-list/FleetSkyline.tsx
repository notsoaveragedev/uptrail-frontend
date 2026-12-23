import { useState } from "react";
import { Link, useParams } from "react-router";
import { MonitorLatency } from "@/components/monitors/MonitorLatency";
import { StatusIcon } from "@/components/monitors/StatusIcon";
import { tickHeight } from "@/lib/checkStream";
import { paths } from "@/lib/paths";
import { STATUS_FILL } from "@/lib/status";
import type { Monitor } from "@/types/monitor";

const MAX_BARS = 120;
const IDLE_HEIGHT = 0.08;

type FleetSkylineProps = { monitors: Monitor[]; visibleIds: Set<string> };

function barHeight(monitor: Monitor) {
  if (monitor.status === "down") return 1;
  return monitor.latencyMs === null ? IDLE_HEIGHT : tickHeight(monitor.latencyMs);
}

export function FleetSkyline({ monitors, visibleIds }: FleetSkylineProps) {
  const { orgSlug = "" } = useParams();
  const [hovered, setHovered] = useState<Monitor | null>(null);

  // The table below lists the same monitors, so the bars stay out of the tab order.
  return (
    <div aria-hidden className="flex flex-col bg-card" onPointerLeave={() => setHovered(null)}>
      <div className="grid-lines flex h-20 items-end px-4 pt-3">
        {monitors.slice(0, MAX_BARS).map((monitor) => (
          <Link
            key={monitor.id}
            to={paths.monitor(orgSlug, monitor.id)}
            tabIndex={-1}
            onPointerEnter={() => setHovered(monitor)}
            className={`flex h-full min-w-0 flex-1 items-end px-px transition-opacity duration-200 sm:px-0.5 ${
              visibleIds.has(monitor.id) && (!hovered || hovered.id === monitor.id) ? "" : "opacity-25"
            }`}
          >
            <span
              className={`skyline-bar w-full rounded-t-xs ${STATUS_FILL[monitor.status]}`}
              style={{ height: `${barHeight(monitor) * 100}%` }}
            />
          </Link>
        ))}
      </div>
      <p className="flex h-8 items-center gap-2 border-t border-line px-4 text-xs text-muted">
        {hovered ? (
          <>
            <StatusIcon status={hovered.status} className="size-3.5" />
            <span className="truncate font-medium text-ink">{hovered.name}</span>
            <MonitorLatency ms={hovered.latencyMs} status={hovered.status} className="ml-auto text-xs" />
          </>
        ) : (
          <>
            <span className="truncate">Last response from every monitor</span>
            <span className="ml-auto shrink-0 text-subtle">Taller is slower</span>
          </>
        )}
      </p>
    </div>
  );
}
