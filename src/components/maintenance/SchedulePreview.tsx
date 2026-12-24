import type { ReactNode } from "react";
import { LuTriangleAlert } from "react-icons/lu";
import { formatDateTime, plural } from "@/lib/format";
import { durationLabel, recurrenceLabel, shownOccurrence } from "@/lib/maintenance";
import { clashesFor, laneRuns, upcomingLane } from "@/lib/maintenanceLane";
import type { MaintenanceWindow } from "@/types/maintenance";
import { RhythmHeader } from "./RhythmHeader";
import { RhythmLane } from "./RhythmLane";

type SchedulePreviewProps = { entry: MaintenanceWindow; windows: MaintenanceWindow[]; now: number };

export function SchedulePreview({ entry, windows, now }: SchedulePreviewProps) {
  if (entry.endsAt <= entry.startsAt) return <p className="text-muted">Pick an end after the start to see the plan.</p>;

  const clashes = clashesFor(entry, windows, now);
  const { start } = shownOccurrence(entry, now);
  const lane = upcomingLane(start);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-ink">
        Pauses alerts for {plural(entry.monitorIds.length, "monitor")} for {durationLabel(entry)},{" "}
        {recurrenceLabel(entry.recurrence)}, {start > now ? "starting" : "from"} {formatDateTime(start)}.
      </p>
      <div className="rounded-md border border-line px-3 py-2">
        <RhythmHeader lane={lane} now={now} />
        <LaneRow title="This window">
          <RhythmLane lane={lane} runs={laneRuns(entry, clashes, lane)} label="Runs of this window" className="h-7" />
        </LaneRow>
        {clashes.map((other) => (
          <LaneRow key={other.id} title={other.title}>
            <RhythmLane
              lane={lane}
              runs={laneRuns(other, [entry], lane)}
              label={`Runs of ${other.title}`}
              className="h-7"
            />
          </LaneRow>
        ))}
      </div>
      {clashes.length > 0 && (
        <p className="flex gap-2 text-degraded">
          <LuTriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          Overlaps {clashes.map(({ title }) => title).join(", ")} on at least one monitor. Both can run; check it is
          intended.
        </p>
      )}
    </div>
  );
}

function LaneRow({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-t border-line pt-1.5">
      <p className="truncate text-xs text-muted">{title}</p>
      {children}
    </div>
  );
}
