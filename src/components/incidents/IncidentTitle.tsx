import { Link, useParams } from "react-router";
import { SeverityLabel } from "@/components/alerts/SeverityLabel";
import { projectLabel } from "@/lib/monitors";
import { paths } from "@/lib/paths";
import type { Incident } from "@/types/incident";

type IncidentTitleProps = { incident: Incident; linkClassName?: string };

export function IncidentTitle({ incident, linkClassName = "" }: IncidentTitleProps) {
  const { orgSlug = "", projectSlug } = useParams();
  const moreMonitors = incident.monitorIds.length - 1;

  return (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <Link
        to={paths.incident(orgSlug, incident.id)}
        className={`truncate font-medium text-ink outline-none hover:text-ink hover:underline ${linkClassName}`}
      >
        {incident.title}
      </Link>
      <span className="flex min-w-0 items-center gap-2 text-xs text-muted">
        <SeverityLabel severity={incident.severity} />
        <span className="shrink-0 font-mono">{incident.id}</span>
        {!projectSlug && <span className="truncate">{projectLabel(incident.project)}</span>}
        {moreMonitors > 0 && <span className="shrink-0">+{moreMonitors} more</span>}
      </span>
    </span>
  );
}
