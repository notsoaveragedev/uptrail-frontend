import { useMemo, useState } from "react";
import { allIncidents, snapshotDays, worstStatus } from "@/lib/publicStatus";
import type { SnapshotDay, StatusSnapshot } from "@/types/statusPage";
import { ComponentGroup } from "./ComponentGroup";
import { rulerGrid } from "./layout";
import { IncidentLane, RulerHeader } from "./RulerHeader";

type ComponentRulerProps = {
  snapshot: StatusSnapshot;
  dayCount: number;
  isMobile: boolean;
  flashingIds: Set<string>;
  highlightedId: string | null;
  onOpenIncident: (incidentId: string) => void;
};

export function ComponentRuler({
  snapshot,
  dayCount,
  isMobile,
  flashingIds,
  highlightedId,
  onOpenIncident,
}: ComponentRulerProps) {
  const [cursorDay, setCursorDay] = useState<number | null>(null);
  const days = useMemo(() => snapshotDays(snapshot).slice(-dayCount), [snapshot, dayCount]);
  const incidents = allIncidents(snapshot);
  const showBars = snapshot.options.showUptimeBars;
  const activeIndex = cursorDay !== null && cursorDay < days.length ? cursorDay : null;
  const hasRuler = showBars && !isMobile && days.length > 0;
  const hasIssues = snapshot.groups.some((group) => !["up", "paused"].includes(worstStatus(group.components)));

  function openDay(day: SnapshotDay) {
    if (day.incidentIds.length > 0) onOpenIncident(day.incidentIds[0]);
  }

  return (
    <section
      aria-label="Components"
      data-ruler
      onPointerLeave={(event) => event.pointerType === "mouse" && setCursorDay(null)}
      className="relative"
    >
      {hasRuler && (
        <>
          <RulerHeader days={days} incidents={incidents} activeDay={activeIndex === null ? null : days[activeIndex]} />
          <IncidentLane days={days} activeIndex={activeIndex} onHover={setCursorDay} onOpenDay={openDay} />
        </>
      )}
      {snapshot.groups.map((group, index) => (
        <ComponentGroup
          key={group.id}
          name={group.name}
          components={group.components}
          isOpenByDefault={!hasIssues || !["up", "paused"].includes(worstStatus(group.components))}
          flashingIds={flashingIds}
          highlightedId={highlightedId}
          firstDelayMs={index * 60}
          rowOptions={{
            incidents,
            dayCount,
            showBars,
            isMobile,
            cursor: { day: activeIndex, onChange: setCursorDay },
            onOpenDay: openDay,
          }}
        />
      ))}
      {snapshot.groups.length === 0 && (
        <p className="border-t border-line px-5 py-4 text-muted">No components on this page yet.</p>
      )}
      {hasRuler && activeIndex !== null && (
        <span aria-hidden className={`pointer-events-none absolute inset-0 top-10 ${rulerGrid(false)}`}>
          <span className="relative col-start-2 h-full">
            <span
              className="absolute inset-y-0 w-px bg-ink"
              style={{ left: `${((activeIndex + 0.5) / days.length) * 100}%` }}
            />
          </span>
        </span>
      )}
    </section>
  );
}
