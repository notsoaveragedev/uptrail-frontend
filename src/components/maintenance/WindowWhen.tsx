import { Tooltip } from "antd";
import { formatDateTime, formatTime } from "@/lib/format";
import { durationLabel, recurrenceLabel, shownOccurrence } from "@/lib/maintenance";
import { formatInZone, localTimezone, offsetLabel, zoneCity } from "@/lib/timezones";
import type { MaintenanceWindow } from "@/types/maintenance";

export function WindowWhen({ entry, now }: { entry: MaintenanceWindow; now: number }) {
  const { start, end } = shownOccurrence(entry, now);
  const isElsewhere = offsetLabel(entry.timezone) !== offsetLabel(localTimezone());

  return (
    <span className="flex flex-col gap-0.5">
      <span className="font-mono whitespace-nowrap text-ink">
        {formatDateTime(start)}–{formatTime(end)}
      </span>
      <span className="truncate text-xs text-muted">
        {durationLabel(entry)}, {recurrenceLabel(entry.recurrence)}
        {isElsewhere && (
          <Tooltip title={`${formatInZone(start, entry.timezone, true)}–${formatInZone(end, entry.timezone)}`}>
            <span className="ml-2 underline decoration-line-strong decoration-dotted underline-offset-2">
              {formatInZone(start, entry.timezone)} in {zoneCity(entry.timezone)}
            </span>
          </Tooltip>
        )}
      </span>
    </span>
  );
}
