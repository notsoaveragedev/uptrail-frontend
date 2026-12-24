import { useState, type ReactNode } from "react";
import { DayHeader } from "@/components/ui/DayHeader";
import { useNow } from "@/hooks/useNow";
import { groupByDay } from "@/lib/dates";
import type { Incident } from "@/types/incident";
import { TimelineRow } from "./TimelineRow";

type IncidentTimelineProps = {
  incident: Incident;
  composer: ReactNode;
};

export function IncidentTimeline({ incident, composer }: IncidentTimelineProps) {
  const now = useNow(60_000);
  const [initialIds] = useState(() => new Set(incident.timeline.map((entry) => entry.id)));
  const days = groupByDay(incident.timeline, (entry) => entry.at, now);

  return (
    <section aria-label="Timeline" className="min-w-0 bg-card">
      <h2 className="border-b border-line px-4 py-3 font-medium text-ink">Timeline</h2>
      <div className="border-b border-line p-4">{composer}</div>
      {days.map((day) => (
        <section key={day.key} aria-label={day.label}>
          <DayHeader label={day.label} className="border-b border-line" />
          <ol className="divide-y divide-line border-b border-line">
            {day.items.map((entry) => (
              <TimelineRow key={entry.id} entry={entry} isNew={!initialIds.has(entry.id)} />
            ))}
          </ol>
        </section>
      ))}
    </section>
  );
}
