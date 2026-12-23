import { Tooltip } from "antd";
import { MonitorLatency } from "@/components/monitors/MonitorLatency";
import { StatusLabel } from "@/components/monitors/StatusLabel";
import { Card } from "@/components/ui/Card";
import { tickHeight } from "@/lib/checkStream";
import { formatClock, latencyText } from "@/lib/format";
import { STATUS_FILL, STATUS_LABELS } from "@/lib/status";
import type { Monitor } from "@/types/monitor";
import type { RecentCheck, RegionStat } from "@/types/monitorDetail";
import { NextCheck } from "./NextCheck";

const CHECKS_PER_REGION = 30;

type RegionLanesProps = { monitor: Monitor; regions: RegionStat[]; checks: RecentCheck[] };

export function RegionLanes({ monitor, regions, checks }: RegionLanesProps) {
  const isPaused = monitor.status === "paused";

  return (
    <Card title="Checks by region" extra={<NextCheck monitor={monitor} />} className="overflow-hidden">
      <ul className="divide-y divide-line border-t border-line">
        {regions.map((region) => (
          <li key={region.code} className="grid grid-cols-2 sm:grid-cols-[11rem_minmax(0,1fr)_8rem]">
            <div className="flex flex-col justify-center gap-1 px-4 py-3 sm:border-r sm:border-line">
              <span className="flex items-baseline justify-between gap-2">
                <span className="font-medium">{region.city}</span>
                <span className="font-mono text-xs text-subtle">{region.code}</span>
              </span>
              <StatusLabel status={isPaused ? "paused" : region.status} />
            </div>
            <RegionChecks
              region={region}
              checks={checks.filter((check) => check.region === region.code).slice(0, CHECKS_PER_REGION)}
            />
            <div className="flex flex-col items-end justify-center gap-1 px-4 py-3 max-sm:col-start-2 max-sm:row-start-1 sm:border-l sm:border-line">
              <MonitorLatency ms={isPaused ? null : region.latencyMs} status={isPaused ? "paused" : region.status} />
              <span className="text-xs text-subtle">p95 {latencyText(region.p95Ms)}</span>
            </div>
          </li>
        ))}
      </ul>
      <p className="flex justify-between border-t border-line px-4 py-2 text-xs text-subtle sm:pr-35 sm:pl-47">
        <span>{CHECKS_PER_REGION} checks ago</span>
        <span className="max-sm:hidden">Taller is slower</span>
        <span>Latest</span>
      </p>
    </Card>
  );
}

function RegionChecks({ region, checks }: { region: RegionStat; checks: RecentCheck[] }) {
  const failed = checks.filter((check) => check.status === "down").length;

  return (
    <div
      role="img"
      aria-label={`${region.city}: ${failed} of the last ${checks.length} checks failed`}
      className="flex h-16 items-end px-4 pt-3 max-sm:col-span-2 max-sm:border-t max-sm:border-line"
    >
      {checks.toReversed().map((check) => (
        <Tooltip
          key={check.id}
          title={`${formatClock(check.checkedAt)}, ${STATUS_LABELS[check.status].toLowerCase()}, ${latencyText(check.responseMs)}`}
        >
          <span className="group/check flex h-full flex-1 items-end px-px sm:px-0.5">
            <span
              className={`mx-auto w-full max-w-1.5 rounded-t-xs transition-opacity group-hover/check:opacity-70 ${STATUS_FILL[check.status]}`}
              style={{ height: `${tickHeight(check.responseMs) * 100}%` }}
            />
          </span>
        </Tooltip>
      ))}
    </div>
  );
}
