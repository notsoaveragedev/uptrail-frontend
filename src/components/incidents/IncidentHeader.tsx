import { Link, useParams } from "react-router";
import { SeverityLabel } from "@/components/alerts/SeverityLabel";
import { projectLabel } from "@/lib/monitors";
import { paths } from "@/lib/paths";
import type { Incident } from "@/types/incident";
import { AssigneeMenu } from "./AssigneeMenu";
import { IncidentMenu } from "./IncidentMenu";
import { IncidentStatusLabel } from "./IncidentStatusLabel";

export function IncidentHeader({ incident }: { incident: Incident }) {
  const { orgSlug = "" } = useParams();

  return (
    <div className="flex flex-col gap-3">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2">
        <Link to={paths.incidents(orgSlug)} className="text-muted hover:text-ink">
          Incidents
        </Link>
        <span aria-hidden className="text-faint">
          /
        </span>
        <span aria-current="page" className="font-mono text-xs text-ink">
          {incident.id}
        </span>
      </nav>
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 tabIndex={-1} className="display text-title wrap-break-word outline-none">
            {incident.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <SeverityLabel severity={incident.severity} />
            <IncidentStatusLabel status={incident.status} />
            <span className="text-muted">{projectLabel(incident.project)}</span>
            <AssigneeMenu incident={incident} />
          </div>
        </div>
        <IncidentMenu incident={incident} />
      </div>
    </div>
  );
}
