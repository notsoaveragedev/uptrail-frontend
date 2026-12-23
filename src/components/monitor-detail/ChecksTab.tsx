import { Link, useParams } from "react-router";
import { Card } from "@/components/ui/Card";
import { countBy } from "@/lib/list";
import { paths } from "@/lib/paths";
import type { RecentCheck } from "@/types/monitorDetail";
import { ChecksTable } from "./ChecksTable";

export function ChecksTab({ monitorId, checks }: { monitorId: string; checks: RecentCheck[] }) {
  const { orgSlug = "" } = useParams();
  const { up = 0, degraded = 0, down = 0 } = countBy(checks, (check) => check.status);

  return (
    <Card
      title="Check results"
      meta={`${up} up · ${degraded} slow · ${down} failed`}
      extra={<Link to={paths.logs(orgSlug, { monitor: monitorId })}>Open in log explorer</Link>}
      className="overflow-hidden"
    >
      <ChecksTable
        checks={checks}
        pagination={{ pageSize: 12, size: "small", showSizeChanger: false, className: "px-4" }}
      />
    </Card>
  );
}
