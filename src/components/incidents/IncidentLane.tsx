import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import { monitorsQuery } from "@/api/monitors";
import { useElementWidth } from "@/hooks/useElementWidth";
import { useNow } from "@/hooks/useNow";
import { rootFontSize } from "@/lib/dom";
import { formatClock, formatDateTime, formatDay, formatTime } from "@/lib/format";
import { lanePercent, lanePins, laneTicks, laneWindow } from "@/lib/incidentLane";
import { incidentPhases, PHASE_LABELS, responseText } from "@/lib/incidentPhases";
import { isIncidentOpen } from "@/lib/incidents";
import type { Incident } from "@/types/incident";
import { LanePins } from "./LanePins";
import { LaneTrack, type LaneCursor } from "./LaneTrack";
import { MonitorLane } from "./MonitorLane";
import { PhaseBar } from "./PhaseBar";

type IncidentLaneProps = {
  incident: Incident;
  onSelectEntry: (entryId: string) => void;
};

const PIN_GAP_REM = 1.75;
const TICK_WIDTH_REM = 5;

export function IncidentLane({ incident, onSelectEntry }: IncidentLaneProps) {
  const { orgSlug = "" } = useParams();
  const { data: monitors = [] } = useQuery(monitorsQuery(orgSlug));
  const [axisRef, width] = useElementWidth<HTMLDivElement>();
  const [cursorAt, setCursorAt] = useState<number | null>(null);
  const now = Math.max(useNow(5_000), incident.updatedAt);

  const window = laneWindow(incident, now);
  const phases = incidentPhases(incident, now);
  const affected = monitors.filter((monitor) => incident.monitorIds.includes(monitor.id));
  const widthRem = width / rootFontSize();
  const cursor: LaneCursor = { window, boundaries: phases.map(({ start }) => start), cursorAt, onMove: setCursorAt };

  function cursorText(at: number) {
    const phase = phases.find(({ start, end }) => at >= start && at < end);
    const isAfter = at >= (incident.resolvedAt ?? now);
    if (phase) return PHASE_LABELS[phase.phase];
    if (!isAfter) return "Before the incident";
    return isIncidentOpen(incident) ? "Now" : "After the incident";
  }

  return (
    <section aria-label="Incident to scale" className="flex flex-col">
      <div className="flex items-center justify-between gap-3 px-4 pt-3.5 pb-1">
        <h2 className="font-medium text-ink">What happened when</h2>
        <p className="truncate text-xs text-muted">
          {cursorAt === null ? (
            formatDateTime(incident.startedAt)
          ) : (
            <>
              <span className="font-mono text-ink">{formatClock(cursorAt)}</span> {cursorText(cursorAt)}
            </>
          )}
        </p>
      </div>

      <LaneTrack label="Events" cursor={cursor} className="h-10">
        {width > 0 && (
          <LanePins
            pins={lanePins(incident.timeline, window, (PIN_GAP_REM / widthRem) * 100)}
            onSelectEntry={onSelectEntry}
          />
        )}
      </LaneTrack>
      <LaneTrack label="Response" cursor={cursor} className="flex h-10 items-center">
        <PhaseBar
          segments={incidentPhases(incident, now)}
          resolvedAt={incident.resolvedAt}
          window={window}
          label={responseText(incident, now)}
          className="h-3 w-full"
        />
      </LaneTrack>
      {affected.map((monitor) => (
        <MonitorLane key={monitor.id} monitor={monitor} incident={incident} cursor={cursor} now={now} />
      ))}
      {affected.length === 0 && (
        <p className="border-t border-line px-4 py-3 text-muted">No monitors are linked to this incident.</p>
      )}

      <div className="border-t border-line px-4 py-2 md:pl-48">
        <div ref={axisRef} aria-hidden className="relative h-4 font-mono text-xs text-subtle">
          {width > 0 &&
            laneTicks(window, Math.max(2, Math.floor(widthRem / TICK_WIDTH_REM))).map((at) => (
              <span
                key={at}
                className="absolute -translate-x-1/2 whitespace-nowrap"
                style={{ left: `clamp(1rem, ${lanePercent(at, window)}%, 100% - 1rem)` }}
              >
                {new Date(at).getHours() + new Date(at).getMinutes() === 0 ? formatDay(at) : formatTime(at)}
              </span>
            ))}
        </div>
      </div>
    </section>
  );
}
