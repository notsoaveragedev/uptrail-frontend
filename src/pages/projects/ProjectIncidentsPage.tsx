import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { incidentsQuery } from "@/api/incidents";
import { IncidentsExplorer } from "@/components/incidents/IncidentsExplorer";

export function ProjectIncidentsPage() {
  const { orgSlug = "", projectSlug = "" } = useParams();
  const { data: incidents } = useQuery(incidentsQuery(orgSlug));

  return <IncidentsExplorer incidents={incidents?.filter((incident) => incident.project === projectSlug)} />;
}
