import { Link, useParams } from "react-router";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { UptimeHistory } from "@/components/monitors/UptimeHistory";
import { Card } from "@/components/ui/Card";
import { paths } from "@/lib/paths";
import type { Monitor } from "@/types/monitor";
import type { MonitorDetail } from "@/types/monitorDetail";
import type { TimeRange } from "@/types/overview";
import { ChecksTable } from "./ChecksTable";
import { RegionLanes } from "./RegionLanes";
import { ResponseChartCard } from "./ResponseChartCard";
import { TimingBreakdownCard } from "./TimingBreakdownCard";
import { UptimeStats } from "./UptimeStats";

const RECENT_CHECKS = 8;

type OverviewTabProps = {
  monitor: Monitor;
  detail: MonitorDetail;
  range: TimeRange;
  onRangeChange: (range: TimeRange) => void;
};

export function OverviewTab({ monitor, detail, range, onRangeChange }: OverviewTabProps) {
  const { orgSlug = "" } = useParams();

  return (
    <div className="flex flex-col gap-4">
      <SectionErrorBoundary>
        <div className="overflow-hidden rounded-lg border border-line bg-card">
          <UptimeStats uptime={detail.uptime} latency={detail.latency} />
          <section aria-label="Daily uptime" className="border-t border-line px-4 py-4">
            <UptimeHistory days={detail.days} />
          </section>
        </div>
      </SectionErrorBoundary>

      <SectionErrorBoundary>
        <RegionLanes monitor={monitor} regions={detail.regions} checks={detail.checks} />
      </SectionErrorBoundary>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <SectionErrorBoundary>
          <ResponseChartCard monitor={monitor} range={range} onRangeChange={onRangeChange} />
        </SectionErrorBoundary>
        <SectionErrorBoundary>
          <TimingBreakdownCard timing={detail.timing} />
        </SectionErrorBoundary>
      </div>

      <SectionErrorBoundary>
        <Card
          title="Recent checks"
          extra={<Link to={paths.logs(orgSlug, { monitor: monitor.id })}>View all checks</Link>}
          className="overflow-hidden"
        >
          <ChecksTable checks={detail.checks.slice(0, RECENT_CHECKS)} />
        </Card>
      </SectionErrorBoundary>
    </div>
  );
}
