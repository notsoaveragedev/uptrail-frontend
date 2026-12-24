import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useParams } from "react-router";
import { incidentQuery } from "@/api/incidents";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { IncidentDetailSkeleton } from "@/components/incidents/IncidentDetailSkeleton";
import { IncidentHeader } from "@/components/incidents/IncidentHeader";
import { IncidentLane } from "@/components/incidents/IncidentLane";
import { IncidentTimeline } from "@/components/incidents/IncidentTimeline";
import { NextAction } from "@/components/incidents/NextAction";
import { PhaseStrip } from "@/components/incidents/PhaseStrip";
import { RelatedAlerts } from "@/components/incidents/RelatedAlerts";
import { UpdateComposer, type ComposerPreset } from "@/components/incidents/UpdateComposer";
import { flashElement, scrollToElement } from "@/lib/dom";
import { timelineEntryId } from "@/lib/incidents";
import { InAppNotFoundPage } from "@/pages/NotFoundPage";
import type { Incident } from "@/types/incident";

export function IncidentPage() {
  const { orgSlug = "", incidentId = "" } = useParams();
  const { data: incident, isPending } = useQuery(incidentQuery(orgSlug, incidentId));

  if (isPending) return <IncidentDetailSkeleton />;
  if (!incident) return <InAppNotFoundPage />;

  return <IncidentDetail key={incident.id} incident={incident} />;
}

function IncidentDetail({ incident }: { incident: Incident }) {
  const composerRef = useRef<HTMLDivElement>(null);
  const [composer, setComposer] = useState<{ key: number; preset: ComposerPreset | null }>({ key: 0, preset: null });

  function openComposer(preset: ComposerPreset) {
    setComposer({ key: composer.key + 1, preset });
    if (composerRef.current) scrollToElement(composerRef.current);
  }

  function showEntry(entryId: string) {
    const row = document.getElementById(timelineEntryId(entryId));
    if (!row) return;
    scrollToElement(row);
    flashElement(row);
    row.focus({ preventScroll: true });
  }

  return (
    <>
      <title>{`${incident.id} ${incident.title} · Uptrail`}</title>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 pb-12">
        <IncidentHeader incident={incident} />
        <div className="overflow-hidden rounded-lg border border-line bg-card">
          <NextAction incident={incident} onCompose={openComposer} />
          <PhaseStrip incident={incident} />
          <SectionErrorBoundary>
            <IncidentLane incident={incident} onSelectEntry={showEntry} />
          </SectionErrorBoundary>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-px overflow-clip rounded-lg border border-line bg-line xl:grid-cols-[minmax(0,1fr)_22rem]">
          <SectionErrorBoundary>
            <IncidentTimeline
              incident={incident}
              composer={
                <div ref={composerRef}>
                  <UpdateComposer key={composer.key} incident={incident} preset={composer.preset} />
                </div>
              }
            />
          </SectionErrorBoundary>
          <SectionErrorBoundary>
            <RelatedAlerts incident={incident} />
          </SectionErrorBoundary>
        </div>
      </div>
    </>
  );
}
