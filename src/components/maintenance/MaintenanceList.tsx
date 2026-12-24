import { LuGlobe } from "react-icons/lu";
import { clashesFor, laneRuns, maintenanceLane, rhythmText } from "@/lib/maintenanceLane";
import type { MaintenancePhase, MaintenanceWindow } from "@/types/maintenance";
import { MaintenanceMenu, type WindowHandlers } from "./MaintenanceMenu";
import { RhythmHeader } from "./RhythmHeader";
import { RhythmLane } from "./RhythmLane";
import { WindowTitle } from "./WindowTitle";
import { WindowWhen } from "./WindowWhen";

type MaintenanceListProps = WindowHandlers & {
  windows: MaintenanceWindow[];
  allWindows: MaintenanceWindow[];
  phase: MaintenancePhase;
  now: number;
};

export function MaintenanceList({ windows, allWindows, phase, now, onEdit, onDuplicate }: MaintenanceListProps) {
  const lane = maintenanceLane(phase, now);

  return (
    <>
      <div className="border-b border-line bg-panel px-4 py-1.5">
        <RhythmHeader lane={lane} now={now} />
      </div>
      <ul className="divide-y divide-line">
        {windows.map((entry) => {
          const clashes = clashesFor(entry, allWindows, now);
          return (
            <li key={entry.id} className="relative flex flex-col gap-2 px-4 py-3">
              <div className="flex items-start justify-between gap-3">
                <WindowTitle
                  entry={entry}
                  clashes={clashes}
                  onEdit={onEdit}
                  buttonClassName="after:absolute after:inset-0"
                />
                <MaintenanceMenu
                  entry={entry}
                  onEdit={onEdit}
                  onDuplicate={onDuplicate}
                  className="relative z-1 shrink-0"
                />
              </div>
              <div className="flex items-end justify-between gap-3">
                <WindowWhen entry={entry} now={now} />
                {entry.showOnStatusPage && (
                  <LuGlobe aria-label="Shown on the status page" className="size-3.5 shrink-0 text-muted" />
                )}
              </div>
              <RhythmLane
                lane={lane}
                runs={laneRuns(entry, clashes, lane)}
                label={rhythmText(entry, now)}
                fill={phase === "past" ? "bg-paused" : undefined}
                className="h-6"
              />
            </li>
          );
        })}
      </ul>
    </>
  );
}
