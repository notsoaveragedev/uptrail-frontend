import { Sparkline } from "@/components/charts/Sparkline";
import { FleetGrid } from "@/components/overview/FleetGrid";
import { DeltaPill, KpiCell } from "@/components/overview/KpiCell";
import { StatusDot } from "@/components/ui/StatusDot";
import { formatLatency, plural } from "@/lib/format";
import { averageHistory, worstFirst, type ProjectHealth } from "@/lib/projects";
import { STATUS_FILL, STATUS_LABELS, STATUSES, UPTIME_THRESHOLDS } from "@/lib/status";
import type { Monitor } from "@/types/monitor";

type ProjectKpisProps = { health: ProjectHealth; monitors: Monitor[]; incidentDays: number; incidentCount: number };

export function ProjectKpis({ health, monitors, incidentDays, incidentCount }: ProjectKpisProps) {
  const { uptime30d, avgLatencyMs, counts, openIncidents } = health;
  const latency = avgLatencyMs === null ? null : formatLatency(avgLatencyMs);
  const isOnTarget = uptime30d !== null && uptime30d >= UPTIME_THRESHOLDS.up;
  const problems = STATUSES.filter((status) => status !== "up" && counts[status] > 0);

  return (
    <div className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-4">
      <KpiCell
        label="Uptime 30d"
        value={uptime30d === null ? "—" : uptime30d.toFixed(2)}
        unit={uptime30d === null ? undefined : "%"}
        caption={`${plural(incidentDays, "day")} with incidents`}
        pill={
          uptime30d !== null && (
            <DeltaPill tone={isOnTarget ? "good" : "bad"}>
              {UPTIME_THRESHOLDS.up}% {isOnTarget ? "met" : "missed"}
            </DeltaPill>
          )
        }
      />
      <KpiCell
        label="Avg response"
        value={latency?.value ?? "—"}
        unit={latency?.unit}
        visual={latency && <Sparkline values={averageHistory(monitors)} className="text-series-1" />}
        caption="Average across running monitors"
      />
      <KpiCell
        label="Monitors"
        value={String(health.total)}
        visual={<FleetGrid statuses={monitors.toSorted(worstFirst).map((monitor) => monitor.status)} />}
        caption={
          problems.length === 0 ? (
            "Nothing needs attention"
          ) : (
            <span className="flex flex-wrap gap-x-3">
              {problems.map((status) => (
                <span key={status} className="flex items-center gap-1.5">
                  <StatusDot fill={STATUS_FILL[status]} />
                  {counts[status]} {STATUS_LABELS[status].toLowerCase()}
                </span>
              ))}
            </span>
          )
        }
        pill={<DeltaPill tone="good">{counts.up} up</DeltaPill>}
      />
      <KpiCell
        label="Open incidents"
        value={String(openIncidents)}
        caption={`${incidentCount} in total`}
        pill={openIncidents === 0 && <DeltaPill tone="good">All clear</DeltaPill>}
      />
    </div>
  );
}
