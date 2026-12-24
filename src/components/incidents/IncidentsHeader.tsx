import type { ReactNode } from "react";
import { Link, useParams } from "react-router";
import { MetaList } from "@/components/ui/MetaList";
import { PageHeader } from "@/components/ui/PageHeader";
import { ASSIGNEE_ME, isIncidentOpen } from "@/lib/incidents";
import { paths } from "@/lib/paths";
import { currentUser } from "@/mocks/workspace";
import type { Incident } from "@/types/incident";

export function IncidentsHeader({ incidents }: { incidents: Incident[] | undefined }) {
  const { orgSlug = "" } = useParams();
  if (!incidents) return <PageHeader title="Incidents" meta="Loading incidents" />;

  const open = incidents.filter(isIncidentOpen);
  const critical = open.filter((incident) => incident.severity === "critical").length;
  const mine = open.filter((incident) => incident.assignee === currentUser.name).length;

  return (
    <PageHeader
      title="Incidents"
      meta={
        open.length === 0 ? (
          "Nothing is open right now"
        ) : (
          <MetaList>
            <CountLink to={paths.incidentsList(orgSlug)} count={open.length} tone="text-down">
              open
            </CountLink>
            {critical > 0 && (
              <CountLink to={paths.incidentsList(orgSlug, { severity: "critical" })} count={critical} tone="text-down">
                critical
              </CountLink>
            )}
            {mine > 0 && (
              <CountLink to={paths.incidentsList(orgSlug, { assignee: ASSIGNEE_ME })} count={mine} tone="text-ink">
                assigned to you
              </CountLink>
            )}
          </MetaList>
        )
      }
    />
  );
}

type CountLinkProps = { to: string; count: number; tone: string; children: ReactNode };

function CountLink({ to, count, tone, children }: CountLinkProps) {
  return (
    <Link to={to} className="text-muted hover:text-ink">
      <span className={`font-mono ${tone}`}>{count}</span> {children}
    </Link>
  );
}
