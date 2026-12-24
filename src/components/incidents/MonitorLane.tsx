import { Link, useParams } from "react-router";
import { StatusBadge } from "@/components/monitors/StatusBadge";
import { latencyText } from "@/lib/format";
import { laneLatency, latencyPath, nearestPoint } from "@/lib/incidentLane";
import { isIncidentOpen } from "@/lib/incidents";
import { paths } from "@/lib/paths";
import type { Incident } from "@/types/incident";
import type { Monitor } from "@/types/monitor";
import { LaneTrack, type LaneCursor } from "./LaneTrack";

type MonitorLaneProps = { monitor: Monitor; incident: Incident; cursor: LaneCursor; now: number };

export function MonitorLane({ monitor, incident, cursor, now }: MonitorLaneProps) {
  const { orgSlug = "" } = useParams();
  const { window, cursorAt } = cursor;
  const points = laneLatency(monitor, incident, window, now);
  const values = points.flatMap(({ ms }) => (ms === null ? [] : [ms]));
  const peakMs = Math.max(0, ...values);
  const isDownNow = isIncidentOpen(incident) && monitor.status === "down";

  function readout() {
    if (values.length === 0) return isDownNow ? "No response" : "No checks recorded";
    if (cursorAt === null || cursorAt > now) return `p95 peak ${latencyText(peakMs)}`;
    const ms = nearestPoint(points, cursorAt)?.ms ?? null;
    return ms === null ? "No response" : `p95 ${latencyText(ms)}`;
  }

  return (
    <LaneTrack
      cursor={cursor}
      className="h-16"
      label={
        <div className="flex min-w-0 flex-1 gap-x-3 gap-y-0.5 max-md:justify-between md:flex-col">
          <Link
            to={paths.monitor(orgSlug, monitor.id)}
            className="truncate text-sm text-ink hover:text-ink hover:underline"
          >
            {monitor.name}
          </Link>
          <span className="shrink-0">{readout()}</span>
          <span className="flex shrink-0 items-center gap-1.5 max-md:hidden">
            <StatusBadge status={monitor.status} />
            now
          </span>
        </div>
      }
    >
      <svg
        role="img"
        aria-label={`${monitor.name} p95 response time, ${readout()}`}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-2 h-12 w-full overflow-visible"
      >
        <path
          d={latencyPath(points, window, peakMs || 1)}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={1.5}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </LaneTrack>
  );
}
