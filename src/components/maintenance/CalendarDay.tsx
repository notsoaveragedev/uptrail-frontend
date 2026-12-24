import { Button, Popover } from "antd";
import { LuPlus } from "react-icons/lu";
import { formatDay } from "@/lib/format";
import type { Occurrence } from "@/lib/maintenance";
import type { MaintenanceWindow } from "@/types/maintenance";
import { CalendarRun } from "./CalendarRun";

type CalendarDayProps = {
  day: number;
  runs: Occurrence[];
  isToday: boolean;
  isDimmed: boolean;
  isSelected: boolean;
  isPhone: boolean;
  onOpen: (entry: MaintenanceWindow) => void;
  onCreate?: (day: number) => void;
};

const VISIBLE_RUNS = 2;
const PHONE_TICKS = 3;

export function CalendarDay(props: CalendarDayProps) {
  const { day, runs, isToday, isDimmed, isSelected, isPhone, onOpen, onCreate } = props;
  const numberTone = isToday ? "font-medium text-accent" : isDimmed ? "text-subtle" : "text-ink";
  const hiddenCount = runs.length - VISIBLE_RUNS;

  if (isPhone) {
    return (
      <div className={`flex h-12 flex-col items-center gap-1.5 pt-1.5 ${isSelected ? "bg-hover" : ""}`}>
        <span className={`font-mono text-xs ${numberTone}`}>{new Date(day).getDate()}</span>
        <span className="flex gap-0.5">
          {runs.slice(0, PHONE_TICKS).map(({ entry, start }) => (
            <span key={entry.id + start} className="h-2 w-1 rounded-xs bg-maintenance" />
          ))}
        </span>
      </div>
    );
  }

  return (
    <div className="group flex h-26 flex-col gap-1 p-2 text-left">
      <div className="flex h-5 items-center justify-between">
        <span className={`font-mono text-xs ${numberTone}`}>{new Date(day).getDate()}</span>
        {onCreate && (
          <Button
            type="text"
            size="small"
            aria-label={`Schedule on ${formatDay(day)}`}
            icon={<LuPlus />}
            className="row-actions"
            onClick={(event) => {
              event.stopPropagation();
              onCreate(day);
            }}
          />
        )}
      </div>
      {runs.slice(0, VISIBLE_RUNS).map((run) => (
        <CalendarRun key={run.entry.id + run.start} run={run} onOpen={onOpen} />
      ))}
      {hiddenCount > 0 && (
        <Popover
          trigger="click"
          content={
            <div className="flex w-60 flex-col gap-1.5" onClick={(event) => event.stopPropagation()}>
              {runs.map((run) => (
                <CalendarRun key={run.entry.id + run.start} run={run} onOpen={onOpen} />
              ))}
            </div>
          }
        >
          <button
            type="button"
            onClick={(event) => event.stopPropagation()}
            className="w-fit cursor-pointer text-xs text-muted hover:text-ink"
          >
            +{hiddenCount} more
          </button>
        </Popover>
      )}
    </div>
  );
}
