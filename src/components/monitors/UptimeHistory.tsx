import { UPTIME_THRESHOLDS, uptimeStatus } from "@/lib/status";
import type { UptimeDay } from "@/types/monitorDetail";
import { UptimeStrip } from "./UptimeStrip";

export function UptimeHistory({ days }: { days: UptimeDay[] }) {
  const badDays = days.filter((day) => uptimeStatus(day.uptime) !== "up").length;

  return (
    <>
      <UptimeStrip days={days} label={`Daily uptime, last ${days.length} days`} />
      <p className="mt-2 flex justify-between gap-3 text-xs text-subtle">
        <span>{days.length} days ago</span>
        <span className="text-muted">
          {badDays === 0
            ? `Every day above ${UPTIME_THRESHOLDS.up}%`
            : `${badDays} ${badDays === 1 ? "day" : "days"} below ${UPTIME_THRESHOLDS.up}%`}
        </span>
        <span>Today</span>
      </p>
    </>
  );
}
