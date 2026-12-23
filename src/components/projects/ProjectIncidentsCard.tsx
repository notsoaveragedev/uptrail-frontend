import { LuCircleCheck } from "react-icons/lu";
import { Link, useParams } from "react-router";
import { SeverityTag } from "@/components/alerts/SeverityTag";
import { IncidentDuration } from "@/components/incidents/IncidentDuration";
import { IncidentStatusPill } from "@/components/incidents/IncidentStatusPill";
import { Card } from "@/components/ui/Card";
import { formatDateTime } from "@/lib/format";
import { isIncidentOpen } from "@/lib/incidents";
import { paths } from "@/lib/paths";
import type { Incident } from "@/types/incident";

const MAX_INCIDENTS = 4;

function openThenLatest(a: Incident, b: Incident) {
  return Number(isIncidentOpen(b)) - Number(isIncidentOpen(a)) || b.startedAt - a.startedAt;
}

export function ProjectIncidentsCard({ incidents, projectSlug }: { incidents: Incident[]; projectSlug: string }) {
  const { orgSlug = "" } = useParams();
  const recent = incidents.toSorted(openThenLatest).slice(0, MAX_INCIDENTS);

  return (
    <Card
      title="Recent incidents"
      extra={<Link to={paths.project(orgSlug, projectSlug, "incidents")}>View all</Link>}
      className="overflow-hidden"
    >
      {recent.length === 0 ? (
        <p className="flex items-center gap-2 border-t border-line px-4 py-4 text-muted">
          <LuCircleCheck aria-hidden className="size-4 text-up" /> No incidents in this project
        </p>
      ) : (
        <ul className="divide-y divide-line border-t border-line">
          {recent.map((incident) => (
            <li key={incident.id}>
              <Link
                to={paths.incident(orgSlug, incident.id)}
                className="grid gap-x-4 gap-y-1.5 px-4 py-3 text-ink transition-colors hover:bg-panel hover:text-ink sm:grid-cols-[minmax(0,1fr)_auto]"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <SeverityTag severity={incident.severity} />
                  <span className="truncate font-medium">{incident.title}</span>
                </span>
                <span className="flex items-center gap-3 text-xs">
                  <IncidentStatusPill status={incident.status} />
                  <span className="text-muted">{formatDateTime(incident.startedAt)}</span>
                  <span className="ml-auto min-w-14 text-right font-mono">
                    <IncidentDuration incident={incident} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
