import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { monitorsQuery } from "@/api/monitors";
import { MetaList } from "@/components/ui/MetaList";
import { useNow } from "@/hooks/useNow";
import { dashboardStats } from "@/lib/dashboards";
import { formatAgo, formatUptime, latencyText } from "@/lib/format";
import { paths } from "@/lib/paths";
import { latencyTone, uptimeTone } from "@/lib/status";

type DashboardStatusLineProps = {
  project: string;
  refreshedAt: number;
};

export function DashboardStatusLine({ project, refreshedAt }: DashboardStatusLineProps) {
  const { orgSlug = "" } = useParams();
  const now = useNow();
  const { data: monitors } = useQuery(monitorsQuery(orgSlug));

  if (!monitors) return <span className="text-xs text-subtle">Loading live numbers…</span>;

  const { uptime, p95, down } = dashboardStats(monitors, project);

  return (
    <MetaList className="text-xs text-muted">
      <span>
        <span className={`font-medium ${uptimeTone(uptime)}`}>{formatUptime(uptime)}</span> uptime
      </span>
      <span>
        <span className={`font-medium ${p95 === null ? "text-subtle" : latencyTone(p95)}`}>
          {p95 === null ? "—" : latencyText(p95)}
        </span>{" "}
        p95
      </span>
      <Link to={paths.monitors(orgSlug, { status: "down", project })} className="text-muted hover:text-ink">
        <span className={`font-medium ${down > 0 ? "text-down" : "text-ink"}`}>{down}</span> down
      </Link>
      <span className="tabular-nums">refreshed {formatAgo(refreshedAt, now)}</span>
    </MetaList>
  );
}
