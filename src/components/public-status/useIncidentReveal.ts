import { useEffect, useState } from "react";
import { flashElement, scrollToElement } from "@/lib/dom";
import { daysToReveal, findIncident, HISTORY_PAGE_DAYS, incidentAnchorId } from "@/lib/publicStatus";
import type { StatusSnapshot } from "@/types/statusPage";

export function useIncidentReveal(snapshot: StatusSnapshot) {
  const [shownDays, setShownDays] = useState(HISTORY_PAGE_DAYS);
  const [target, setTarget] = useState<{ id: string } | null>(null);

  useEffect(() => {
    const element = target && document.getElementById(incidentAnchorId(target.id));
    if (!element) return;
    scrollToElement(element);
    flashElement(element);
  }, [target]);

  function reveal(incidentId: string) {
    const incident = findIncident(snapshot, incidentId);
    if (!incident) return;
    setShownDays((days) => Math.max(days, daysToReveal(incident, snapshot.generatedAt)));
    setTarget({ id: incidentId });
  }

  return { shownDays, reveal, loadOlder: () => setShownDays((days) => days + HISTORY_PAGE_DAYS) };
}
