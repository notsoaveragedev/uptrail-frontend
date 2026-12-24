import { useState } from "react";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { useIncidentFilters } from "@/hooks/useIncidentFilters";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useNow } from "@/hooks/useNow";
import { filterIncidents, incidentTabCounts } from "@/lib/incidents";
import { currentUser } from "@/mocks/workspace";
import type { Incident } from "@/types/incident";
import { IncidentBulkBar } from "./IncidentBulkBar";
import { IncidentPanel } from "./IncidentPanel";
import { IncidentsEmptyState } from "./IncidentsEmptyState";
import { IncidentsList } from "./IncidentsList";
import { IncidentsSkeleton } from "./IncidentsSkeleton";
import { IncidentsTable } from "./IncidentsTable";
import { IncidentsToolbar } from "./IncidentsToolbar";

type IncidentsExplorerProps = {
  incidents: Incident[] | undefined;
  onDeclare?: () => void;
};

export function IncidentsExplorer({ incidents, onDeclare }: IncidentsExplorerProps) {
  const { tab, filters } = useIncidentFilters();
  const now = useNow(30_000);
  const isPhone = useMediaQuery("(max-width: 767px)");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const all = incidents ?? [];
  const visible = filterIncidents(all, tab, filters, currentUser.name);
  const selected = isPhone ? [] : visible.filter((incident) => selectedIds.includes(incident.id));

  return (
    <div className="pb-24">
      <div className="overflow-hidden rounded-lg border border-line bg-card">
        <IncidentsToolbar
          incidents={all}
          tabCounts={incidentTabCounts(all, filters, currentUser.name)}
          onDeclare={onDeclare}
        />
        <SectionErrorBoundary>
          {incidents ? (
            <>
              <IncidentPanel incidents={all} now={now} />
              {visible.length === 0 ? (
                <IncidentsEmptyState incidents={all} now={now} />
              ) : isPhone ? (
                <IncidentsList key={tab} incidents={visible} now={now} />
              ) : (
                <IncidentsTable
                  key={tab}
                  incidents={visible}
                  selectedIds={selected.map((incident) => incident.id)}
                  onSelect={setSelectedIds}
                  now={now}
                />
              )}
            </>
          ) : (
            <IncidentsSkeleton />
          )}
        </SectionErrorBoundary>
      </div>
      <IncidentBulkBar selected={selected} onClear={() => setSelectedIds([])} />
    </div>
  );
}
