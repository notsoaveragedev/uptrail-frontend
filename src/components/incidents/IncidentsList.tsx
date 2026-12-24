import { Button } from "antd";
import { useState } from "react";
import { incidentPhases, responseScale, responseText } from "@/lib/incidentPhases";
import type { Incident } from "@/types/incident";
import { IncidentDuration } from "./IncidentDuration";
import { IncidentStatusLabel } from "./IncidentStatusLabel";
import { IncidentTitle } from "./IncidentTitle";
import { IncidentWhen } from "./IncidentWhen";
import { PhaseBar } from "./PhaseBar";

const PAGE_STEP = 12;

export function IncidentsList({ incidents, now }: { incidents: Incident[]; now: number }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);
  const scaleMs = responseScale(incidents, now);

  return (
    <>
      <ul className="divide-y divide-line">
        {incidents.slice(0, visibleCount).map((incident) => (
          <li key={incident.id} className="relative flex flex-col gap-2.5 px-4 py-3">
            <IncidentTitle
              incident={incident}
              linkClassName="after:absolute after:inset-0 focus-visible:after:shadow-[inset_0_0_0_2px_var(--accent)]"
            />
            <div className="overflow-hidden bg-panel">
              <PhaseBar
                segments={incidentPhases(incident, now)}
                resolvedAt={incident.resolvedAt}
                window={{ start: incident.startedAt, end: incident.startedAt + scaleMs }}
                label={responseText(incident, now)}
              />
            </div>
            <div className="flex items-center justify-between gap-3 text-xs">
              <IncidentStatusLabel status={incident.status} />
              <span className="text-muted">
                <span className="font-mono text-ink">
                  <IncidentDuration incident={incident} />
                </span>{" "}
                <IncidentWhen incident={incident} />
              </span>
            </div>
          </li>
        ))}
      </ul>
      {visibleCount < incidents.length && (
        <div className="border-t border-line p-3">
          <Button className="w-full" onClick={() => setVisibleCount(visibleCount + PAGE_STEP)}>
            Show more ({incidents.length - visibleCount} left)
          </Button>
        </div>
      )}
    </>
  );
}
