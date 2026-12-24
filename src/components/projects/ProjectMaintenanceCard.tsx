import { useQuery } from "@tanstack/react-query";
import { LuWrench } from "react-icons/lu";
import { Link, useParams } from "react-router";
import { maintenanceQuery } from "@/api/maintenance";
import { Card } from "@/components/ui/Card";
import { formatDateTime } from "@/lib/format";
import { maintenancePhase, nextStart } from "@/lib/maintenance";
import { paths } from "@/lib/paths";

const MAX_WINDOWS = 3;

export function ProjectMaintenanceCard({ projectSlug, now }: { projectSlug: string; now: number }) {
  const { orgSlug = "" } = useParams();
  const { data: windows = [], isPending } = useQuery(maintenanceQuery(orgSlug));
  const upcoming = windows
    .filter((entry) => entry.project === projectSlug && maintenancePhase(entry, now) !== "past")
    .sort((a, b) => nextStart(a, now) - nextStart(b, now))
    .slice(0, MAX_WINDOWS);

  return (
    <Card
      title="Maintenance"
      extra={<Link to={paths.maintenance(orgSlug, { project: projectSlug })}>View all</Link>}
      className="overflow-hidden"
    >
      {upcoming.length === 0 ? (
        <p className="border-t border-line px-4 py-4 text-muted">
          {isPending ? "Loading maintenance" : "Nothing scheduled. Alerts fire normally."}
        </p>
      ) : (
        <ul className="divide-y divide-line border-t border-line">
          {upcoming.map((entry) => (
            <li key={entry.id} className="flex items-center gap-2.5 px-4 py-3">
              <LuWrench aria-hidden className="size-4 shrink-0 text-maintenance" />
              <span className="min-w-0 flex-1 truncate font-medium">{entry.title}</span>
              {maintenancePhase(entry, now) === "active" ? (
                <span className="text-xs text-maintenance">In progress</span>
              ) : (
                <span className="text-xs text-muted">{formatDateTime(nextStart(entry, now))}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
