import { Sparkline } from "@/components/charts/Sparkline";
import { UptimeValue } from "@/components/monitors/UptimeValue";
import { formatDay } from "@/lib/format";
import { dayIncidentText } from "@/lib/publicStatus";
import type { PublicIncident, SnapshotComponent, SnapshotDay } from "@/types/statusPage";
import { ComponentStatusLabel } from "./ComponentStatusLabel";
import { DayStrip, type DayCursor } from "./DayStrip";
import { rulerGrid } from "./layout";

type ComponentRowProps = {
  component: SnapshotComponent;
  incidents: PublicIncident[];
  dayCount: number;
  showBars: boolean;
  isMobile: boolean;
  isFlashing: boolean;
  isHighlighted: boolean;
  cursor: DayCursor;
  delayMs: number;
  onOpenDay: (day: SnapshotDay) => void;
};

export function ComponentRow({
  component,
  incidents,
  dayCount,
  showBars,
  isMobile,
  isFlashing,
  isHighlighted,
  cursor,
  delayMs,
  onOpenDay,
}: ComponentRowProps) {
  const days = component.days.slice(-dayCount);
  const activeDay = cursor.day === null ? undefined : days[cursor.day];
  const uptime = <UptimeValue value={activeDay ? activeDay.uptime : component.uptime} />;
  const strip = showBars && (
    <DayStrip
      days={days}
      incidents={incidents}
      label={`${component.name}, daily uptime`}
      cursor={cursor}
      liveStatus={component.status}
      delayMs={delayMs}
      onOpenDay={onOpenDay}
    />
  );
  const state = `${isFlashing ? "animate-[flash_1.2s_ease-out]" : ""} ${isHighlighted ? "outline-2 -outline-offset-2 outline-accent" : ""}`;

  if (isMobile) {
    return (
      <li className={`flex flex-col gap-2 border-t border-line px-4 py-3.5 ${state}`}>
        <div className="flex items-center justify-between gap-3">
          <span className="min-w-0 truncate font-medium">{component.name}</span>
          <ComponentStatusLabel status={component.status} />
        </div>
        {strip}
        <div className="flex items-baseline justify-between gap-3 text-xs text-muted">
          <span className="min-w-0 truncate">
            {activeDay
              ? `${formatDay(activeDay.date)}, ${dayIncidentText(activeDay, incidents)}`
              : `Last ${dayCount} days`}
          </span>
          {uptime}
        </div>
      </li>
    );
  }

  return (
    <li className={`min-h-13 border-t border-line py-2 ${rulerGrid(false)} ${state}`}>
      <div className="flex min-w-0 flex-col pl-6">
        <span className="truncate">{component.name}</span>
        {component.latency && (
          <span title="Response time, last hour">
            <Sparkline values={component.latency} />
          </span>
        )}
      </div>
      {strip || <span />}
      <span className="text-right">{uptime}</span>
      <ComponentStatusLabel status={component.status} />
    </li>
  );
}
