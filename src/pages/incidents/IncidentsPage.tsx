import { useQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { useParams } from "react-router";
import { incidentsQuery } from "@/api/incidents";
import { IncidentsExplorer } from "@/components/incidents/IncidentsExplorer";
import { IncidentsHeader } from "@/components/incidents/IncidentsHeader";
import { useLazyDisclosure } from "@/hooks/useLazyDisclosure";
import { lazyComponent } from "@/lib/lazyPage";

const DeclareIncidentModal = lazyComponent(
  () => import("@/components/incidents/DeclareIncidentModal"),
  "DeclareIncidentModal",
);

export function IncidentsPage() {
  const { orgSlug = "" } = useParams();
  const { data: incidents } = useQuery(incidentsQuery(orgSlug));
  const declare = useLazyDisclosure();

  return (
    <>
      <title>Incidents · Uptrail</title>
      <div className="flex flex-col gap-5">
        <IncidentsHeader incidents={incidents} />
        <IncidentsExplorer incidents={incidents} onDeclare={declare.open} />
      </div>
      <Suspense fallback={null}>
        {declare.hasOpened && <DeclareIncidentModal open={declare.isOpen} onClose={declare.close} />}
      </Suspense>
    </>
  );
}
