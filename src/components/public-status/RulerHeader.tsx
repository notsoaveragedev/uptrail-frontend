import { formatDay } from "@/lib/format";
import { dayIncidentText, dayStatus } from "@/lib/publicStatus";
import { STATUS_FILL } from "@/lib/status";
import type { PublicIncident, SnapshotDay } from "@/types/statusPage";
import { rulerGrid } from "./layout";

type RulerHeaderProps = {
  days: SnapshotDay[];
  incidents: PublicIncident[];
  activeDay: SnapshotDay | null;
};

const TICK_DAYS = 30;

export function RulerHeader({ days, incidents, activeDay }: RulerHeaderProps) {
  return (
    <div aria-hidden className={`h-10 border-t border-line text-xs text-muted ${rulerGrid(false)}`}>
      <span>Components</span>
      {activeDay ? (
        <span className="truncate text-ink">
          <span className="font-mono">{formatDay(activeDay.date)}</span>
          <span className="ml-3">{dayIncidentText(activeDay, incidents)}</span>
        </span>
      ) : (
        <span className="relative h-4 font-mono">
          {days.map(
            (day, index) =>
              index % TICK_DAYS === 0 && (
                <span
                  key={day.date}
                  className="absolute whitespace-nowrap"
                  style={{ left: `${(index / days.length) * 100}%` }}
                >
                  {formatDay(day.date)}
                </span>
              ),
          )}
          <span className="absolute right-0">Today</span>
        </span>
      )}
      <span className="text-right">{activeDay ? "That day" : "Uptime"}</span>
      <span>Now</span>
    </div>
  );
}

type IncidentLaneProps = {
  days: SnapshotDay[];
  activeIndex: number | null;
  onHover: (day: number) => void;
  onOpenDay: (day: SnapshotDay) => void;
};

export function IncidentLane({ days, activeIndex, onHover, onOpenDay }: IncidentLaneProps) {
  return (
    <div aria-hidden className={`h-7 ${rulerGrid(false)}`}>
      <span className="text-xs text-muted">Incidents</span>
      <span className="flex h-full items-center gap-px">
        {days.map((day, index) => {
          const status = dayStatus(day);
          const hasIncident = day.incidentIds.length > 0;
          return (
            <span
              key={day.date}
              onPointerEnter={() => onHover(index)}
              onClick={() => hasIncident && onOpenDay(day)}
              className={`flex h-full min-w-0 flex-1 items-center justify-center ${hasIncident ? "cursor-pointer" : ""}`}
            >
              {hasIncident && status && (
                <span
                  className={`size-1.5 shrink-0 rotate-45 transition-transform ${STATUS_FILL[status]} ${activeIndex === index ? "scale-150" : ""}`}
                />
              )}
            </span>
          );
        })}
      </span>
    </div>
  );
}
