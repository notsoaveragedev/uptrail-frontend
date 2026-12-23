import { Sparkline } from "@/components/charts/Sparkline";
import { StatusDot } from "@/components/ui/StatusDot";
import { TickMeter } from "@/components/ui/TickMeter";
import { errorBudgetLeft, sampleEvery } from "@/lib/overview";
import { STATUS_FILL, STATUS_LABELS, STATUSES } from "@/lib/status";
import type { MonitorStatus } from "@/types/monitor";
import type { Kpis, StatusCounts } from "@/types/overview";
import { DeltaPill, KpiCell } from "./KpiCell";

const BUDGET_TICKS = 12;
const SPARKLINE_POINTS = 24;
const PROBLEM_STATUSES: MonitorStatus[] = ["degraded", "down", "paused"];

type KpiRowProps = { kpis: Kpis; counts: StatusCounts; totalMonitors: number; p95History: number[] };

export function KpiRow({ kpis, counts, totalMonitors, p95History }: KpiRowProps) {
  const fleet = STATUSES.flatMap((status) => Array<MonitorStatus>(counts[status]).fill(status));
  const budget = errorBudgetLeft(kpis.uptime, kpis.slo);
  const p95Change = kpis.p95 - kpis.p95Previous;

  return (
    <div className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-4">
      <KpiCell
        label="Uptime"
        value={kpis.uptime.toFixed(2)}
        unit="%"
        visual={
          <TickMeter
            value={Math.round((budget / 100) * BUDGET_TICKS)}
            total={BUDGET_TICKS}
            fillClassName="bg-up"
            label="Error budget left"
          />
        }
        caption={`${budget}% of the error budget left`}
        pill={
          <DeltaPill tone={budget > 0 ? "good" : "bad"}>
            {kpis.slo}% {budget > 0 ? "met" : "missed"}
          </DeltaPill>
        }
      />
      <KpiCell
        label="p95 response"
        value={String(kpis.p95)}
        unit="ms"
        visual={<Sparkline values={sampleEvery(p95History, SPARKLINE_POINTS)} className="text-series-1" />}
        caption={`${kpis.p95Previous} ms in the period before`}
        pill={
          <DeltaPill tone={p95Change > 0 ? "bad" : "good"}>
            {p95Change > 0 ? "+" : ""}
            {p95Change} ms
          </DeltaPill>
        }
      />
      <KpiCell
        label="Monitors"
        value={String(totalMonitors)}
        visual={<FleetGrid statuses={fleet} />}
        caption={
          <span className="flex flex-wrap gap-x-3">
            {PROBLEM_STATUSES.map((status) => (
              <span key={status} className="flex items-center gap-1.5">
                <StatusDot fill={STATUS_FILL[status]} />
                {counts[status]} {STATUS_LABELS[status].toLowerCase()}
              </span>
            ))}
          </span>
        }
        pill={<DeltaPill tone="good">{counts.up} up</DeltaPill>}
      />
      <KpiCell
        label="Open incidents"
        value={String(kpis.openIncidents)}
        caption={`${kpis.mttrMinutes}m average time to resolve`}
        pill={
          <DeltaPill tone={kpis.openIncidents <= kpis.openIncidentsPrevious ? "good" : "bad"}>
            was {kpis.openIncidentsPrevious}
          </DeltaPill>
        }
      />
    </div>
  );
}

function FleetGrid({ statuses }: { statuses: MonitorStatus[] }) {
  return (
    <span aria-hidden className="grid grid-flow-col grid-rows-4 gap-0.75">
      {statuses.map((status, index) => (
        <span key={index} className={`size-1.75 rounded-xs ${STATUS_FILL[status]}`} />
      ))}
    </span>
  );
}
