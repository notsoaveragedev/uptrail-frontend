import { useMediaQuery } from "@/hooks/useMediaQuery";
import { fakeRequest } from "@/lib/fakeRequest";
import { MOBILE_STRIP_DAYS } from "@/lib/publicStatus";
import type { StatusSnapshot } from "@/types/statusPage";
import { AnswerRow } from "./AnswerRow";
import { ComponentRuler } from "./ComponentRuler";
import { FRAME } from "./layout";
import { MaintenanceRow } from "./MaintenanceRow";
import { OpenIncidentRow } from "./OpenIncidentRow";
import { PastIncidents } from "./PastIncidents";
import { StatusFooter } from "./StatusFooter";
import { StatusHeader } from "./StatusHeader";
import { StatusThemeScope } from "./StatusThemeScope";
import { useIncidentReveal } from "./useIncidentReveal";
import { useSnapshotChanges } from "./useSnapshotChanges";

type StatusPageViewProps = {
  snapshot: StatusSnapshot;
  isPreview?: boolean;
  viewport?: "desktop" | "mobile";
  highlightedId?: string | null;
  checkedAt?: number;
  isStale?: boolean;
  onSubscribe?: (email: string) => Promise<void>;
};

function simulateSubscribe() {
  return fakeRequest(600);
}

export function StatusPageView({
  snapshot,
  isPreview = false,
  viewport,
  highlightedId = null,
  checkedAt = snapshot.generatedAt,
  isStale = false,
  onSubscribe = simulateSubscribe,
}: StatusPageViewProps) {
  const isNarrow = useMediaQuery("(max-width: 767px)");
  const isMobile = (viewport ?? (isNarrow ? "mobile" : "desktop")) === "mobile";
  const { flashingIds, announcement } = useSnapshotChanges(snapshot, !isPreview);
  const { shownDays, reveal, loadOlder } = useIncidentReveal(snapshot);
  const { historyDays } = snapshot.options;
  const Column = isPreview ? "div" : "main";
  const layout = { isPreview, isMobile };

  return (
    <StatusThemeScope theme={snapshot.theme} className={isPreview ? "" : "min-h-dvh"}>
      <Column className={`mx-auto flex w-full max-w-240 flex-col gap-6 ${isMobile ? "px-4 py-6" : "px-6 py-12"}`}>
        <StatusHeader snapshot={snapshot} isMobile={isMobile} onSubscribe={onSubscribe} />
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
        <div className={FRAME}>
          <AnswerRow snapshot={snapshot} checkedAt={checkedAt} isStale={isStale} isMobile={isMobile} />
          {snapshot.activeIncidents.map((incident) => (
            <OpenIncidentRow key={incident.id} incident={incident} slug={snapshot.slug} {...layout} />
          ))}
          {snapshot.maintenance.map((item) => (
            <MaintenanceRow key={item.id} item={item} isMobile={isMobile} />
          ))}
          <ComponentRuler
            snapshot={snapshot}
            dayCount={isMobile ? Math.min(MOBILE_STRIP_DAYS, historyDays) : historyDays}
            isMobile={isMobile}
            flashingIds={flashingIds}
            highlightedId={highlightedId}
            onOpenIncident={reveal}
          />
        </div>
        <PastIncidents
          history={snapshot.history}
          slug={snapshot.slug}
          shownDays={shownDays}
          historyDays={historyDays}
          now={snapshot.generatedAt}
          onLoadOlder={loadOlder}
          {...layout}
        />
        <StatusFooter isPreview={isPreview} />
      </Column>
    </StatusThemeScope>
  );
}
