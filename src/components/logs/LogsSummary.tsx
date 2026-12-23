import type { ReactNode } from "react";
import { StatusIcon } from "@/components/monitors/StatusIcon";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import { useLogsFilters } from "@/hooks/useLogsFilters";
import { formatLatency } from "@/lib/format";
import { latencyTone } from "@/lib/status";
import type { LogsPage } from "@/types/logs";
import { LogsTimeline } from "./LogsTimeline";

const CELL_CLASS = "flex flex-col justify-between gap-2 px-4 py-3.5 text-left";

type LogsSummaryProps = {
  summary: LogsPage | undefined;
  isStale: boolean;
};

export function LogsSummary({ summary, isStale }: LogsSummaryProps) {
  const { filters, setParam, setWindow } = useLogsFilters();
  if (!summary) return <SkeletonBlock className="h-56 w-full shrink-0 lg:h-33" />;

  const isFailedOnly = filters.statuses.length === 1 && filters.statuses[0] === "down";
  const p95 = formatLatency(summary.p95LatencyMs);

  return (
    <div
      className={`grid shrink-0 grid-cols-[minmax(0,1fr)] gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] ${isStale ? "[&_.display]:opacity-50" : ""}`}
    >
      <div aria-live="polite" className="grid grid-cols-3 gap-px">
        <div className={`${CELL_CLASS} bg-card`}>
          <CellContent label="Checks">{summary.total.toLocaleString()}</CellContent>
        </div>
        <button
          type="button"
          aria-pressed={isFailedOnly}
          onClick={() => setParam("status", isFailedOnly ? [] : ["down"])}
          className={`${CELL_CLASS} cursor-pointer -outline-offset-2 transition-colors ${isFailedOnly ? "bg-hover" : "bg-card hover:bg-panel"}`}
        >
          <CellContent label="Failed" icon={<StatusIcon status="down" className="size-3.5" />}>
            {summary.failed.toLocaleString()}
          </CellContent>
        </button>
        <div className={`${CELL_CLASS} bg-card`}>
          <CellContent label="p95 response">
            <span className={latencyTone(summary.p95LatencyMs)}>{p95.value}</span>
            <span className="ml-1 text-sm tracking-normal text-subtle">{p95.unit}</span>
          </CellContent>
        </div>
      </div>
      <LogsTimeline buckets={summary.timeline} isZoomed={filters.window !== null} onZoom={setWindow} />
    </div>
  );
}

function CellContent({ label, icon, children }: { label: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <>
      <span className="flex items-center gap-1.5 text-xs font-medium text-muted">
        {icon}
        {label}
      </span>
      <span className="display text-title transition-opacity sm:text-display lg:text-title xl:text-display">
        {children}
      </span>
    </>
  );
}
