import { Button, Calendar } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { useMemo, useState } from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { useMaintenanceFilters } from "@/hooks/useMaintenanceFilters";
import { addDays, startOfDay } from "@/lib/dates";
import { occurrences, type Occurrence } from "@/lib/maintenance";
import type { MaintenanceWindow } from "@/types/maintenance";
import { CalendarAgenda } from "./CalendarAgenda";
import { CalendarDay } from "./CalendarDay";

type MaintenanceCalendarProps = {
  windows: MaintenanceWindow[];
  now: number;
  isPhone: boolean;
  onOpen: (entry: MaintenanceWindow) => void;
  onCreate: (day: number) => void;
};

function groupRunsByDay(windows: MaintenanceWindow[], month: Dayjs) {
  const from = month.startOf("month").subtract(7, "day").valueOf();
  const to = month.endOf("month").add(14, "day").valueOf();
  const runs = windows.flatMap((entry) => occurrences(entry, from, to)).sort((a, b) => a.start - b.start);
  const byDay = new Map<number, Occurrence[]>();
  for (const run of runs) {
    for (let day = startOfDay(run.start); day < run.end; day = addDays(day, 1)) {
      byDay.set(day, [...(byDay.get(day) ?? []), run]);
    }
  }
  return byDay;
}

export function MaintenanceCalendar({ windows, now, isPhone, onOpen, onCreate }: MaintenanceCalendarProps) {
  const [selected, setSelected] = useState(() => dayjs());
  const byDay = useMemo(() => groupRunsByDay(windows, selected), [windows, selected]);
  const today = startOfDay(now);
  const selectedDay = startOfDay(selected.valueOf());

  return (
    <>
      <Calendar
        value={selected}
        onSelect={(date, { source }) => {
          setSelected(date);
          const day = startOfDay(date.valueOf());
          if (source === "date" && !isPhone && day >= today) onCreate(day);
        }}
        headerRender={() => <CalendarHeader month={selected} hasRuns={windows.length > 0} onChange={setSelected} />}
        fullCellRender={(date) => {
          const day = startOfDay(date.valueOf());
          return (
            <CalendarDay
              day={day}
              runs={byDay.get(day) ?? []}
              isToday={day === today}
              isDimmed={day < today || !date.isSame(selected, "month")}
              isSelected={isPhone && day === selectedDay}
              isPhone={isPhone}
              onOpen={onOpen}
              onCreate={day >= today ? onCreate : undefined}
            />
          );
        }}
        className="maintenance-calendar"
      />
      {isPhone && (
        <CalendarAgenda
          day={selectedDay}
          runs={byDay.get(selectedDay) ?? []}
          onOpen={onOpen}
          onCreate={selectedDay >= today ? onCreate : undefined}
        />
      )}
    </>
  );
}

type CalendarHeaderProps = { month: Dayjs; hasRuns: boolean; onChange: (month: Dayjs) => void };

function CalendarHeader({ month, hasRuns, onChange }: CalendarHeaderProps) {
  const { hasFilters } = useMaintenanceFilters();

  return (
    <div className="flex h-12 items-center gap-1 border-b border-line px-3">
      <Button
        type="text"
        size="small"
        aria-label="Previous month"
        icon={<LuChevronLeft />}
        onClick={() => onChange(month.subtract(1, "month"))}
      />
      <Button
        type="text"
        size="small"
        aria-label="Next month"
        icon={<LuChevronRight />}
        onClick={() => onChange(month.add(1, "month"))}
      />
      <h2 aria-live="polite" className="ml-1 font-medium text-ink">
        {month.format("MMMM YYYY")}
      </h2>
      {hasFilters && !hasRuns && <span className="ml-3 truncate text-muted">No windows match these filters</span>}
      <Button size="small" className="ml-auto" onClick={() => onChange(dayjs())}>
        Today
      </Button>
    </div>
  );
}
