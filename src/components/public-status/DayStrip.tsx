import { useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { formatDay, formatUptime } from "@/lib/format";
import { dayIncidentText, dayStatus } from "@/lib/publicStatus";
import { STATUS_FILL, STATUS_RANK } from "@/lib/status";
import type { MonitorStatus } from "@/types/monitor";
import type { ComponentStatus, PublicIncident, SnapshotDay } from "@/types/statusPage";

export type DayCursor = { day: number | null; onChange: (day: number | null) => void };

type DayStripProps = {
  days: SnapshotDay[];
  incidents: PublicIncident[];
  label: string;
  cursor: DayCursor;
  liveStatus?: ComponentStatus;
  delayMs?: number;
  className?: string;
  onOpenDay?: (day: SnapshotDay) => void;
};

const MOVES: Record<string, (index: number, last: number) => number> = {
  ArrowLeft: (index) => Math.max(0, index - 1),
  ArrowRight: (index, last) => Math.min(last, index + 1),
  Home: () => 0,
  End: (_, last) => last,
};

function barFill(day: SnapshotDay, liveStatus: ComponentStatus | undefined, isActive: boolean) {
  const recorded = dayStatus(day);
  const isWorseNow = liveStatus === "down" || liveStatus === "degraded";
  const status: MonitorStatus | null =
    recorded && isWorseNow && STATUS_RANK[liveStatus] < STATUS_RANK[recorded] ? liveStatus : recorded;
  if (!status) return "border border-line-strong";
  return status === "up" && !isActive ? "bg-up/40" : STATUS_FILL[status];
}

function focusStrip(current: HTMLElement, offset: number) {
  const strips = [...(current.closest("[data-ruler]")?.querySelectorAll<HTMLElement>("[data-strip]") ?? [])];
  strips[strips.indexOf(current) + offset]?.focus();
}

function dayUnderPointer(event: PointerEvent<HTMLElement>, count: number) {
  const { left, width } = event.currentTarget.getBoundingClientRect();
  return Math.min(count - 1, Math.max(0, Math.floor(((event.clientX - left) / width) * count)));
}

export function DayStrip({
  days,
  incidents,
  label,
  cursor,
  liveStatus,
  delayMs = 0,
  className = "h-7",
  onOpenDay,
}: DayStripProps) {
  const last = days.length - 1;
  const current = cursor.day ?? last;
  const day = days[current];
  const hasIncident = cursor.day !== null && day.incidentIds.length > 0;

  const dayBeforePress = useRef<number | null>(null);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    dayBeforePress.current = cursor.day;
    cursor.onChange(dayUnderPointer(event, days.length));
  }

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    const isTouch = (event.nativeEvent as globalThis.PointerEvent).pointerType === "touch";
    const isFirstTap = isTouch && dayBeforePress.current !== cursor.day;
    if (hasIncident && !isFirstTap) onOpenDay?.(day);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const move = MOVES[event.key];
    if (move) cursor.onChange(move(current, last));
    else if (event.key === "ArrowUp" || event.key === "ArrowDown")
      focusStrip(event.currentTarget, event.key === "ArrowUp" ? -1 : 1);
    else if (event.key === "Enter" && hasIncident) onOpenDay?.(day);
    else return;
    event.preventDefault();
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      data-strip
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={days.length}
      aria-valuenow={current + 1}
      aria-valuetext={`${formatDay(day.date)}, ${formatUptime(day.uptime)}, ${dayIncidentText(day, incidents)}`}
      onKeyDown={handleKeyDown}
      onFocus={() => cursor.day === null && cursor.onChange(last)}
      onBlur={() => cursor.onChange(null)}
      onPointerDown={handlePointerDown}
      onPointerMove={(event) => cursor.onChange(dayUnderPointer(event, days.length))}
      onClick={handleClick}
      style={{ animationDelay: `${delayMs}ms` }}
      className={`phase-bar flex touch-pan-y ${days.length > 60 ? "gap-px" : "gap-0.5"} ${hasIncident && onOpenDay ? "cursor-pointer" : ""} ${className}`}
    >
      {days.map((item, index) => (
        <span
          key={item.date}
          className={`min-w-0 flex-1 ${barFill(item, index === last ? liveStatus : undefined, index === cursor.day)}`}
        />
      ))}
    </div>
  );
}
