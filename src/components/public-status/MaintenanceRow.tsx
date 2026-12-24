import { LuWrench } from "react-icons/lu";
import { ProgressTrack } from "@/components/maintenance/ProgressTrack";
import { useNow } from "@/hooks/useNow";
import { formatRemaining } from "@/lib/dates";
import { formatDateTime, formatDay, formatTime } from "@/lib/format";
import { isMaintenanceActive } from "@/lib/publicStatus";
import type { ScheduledMaintenance } from "@/types/statusPage";
import { noticeGrid } from "./layout";

function timeRange({ startsAt, endsAt }: ScheduledMaintenance) {
  const isSameDay = formatDay(startsAt) === formatDay(endsAt);
  return `${formatDateTime(startsAt)} to ${isSameDay ? formatTime(endsAt) : formatDateTime(endsAt)}`;
}

export function MaintenanceRow({ item, isMobile }: { item: ScheduledMaintenance; isMobile: boolean }) {
  const now = useNow(15_000);
  if (item.endsAt <= now) return null;
  const isActive = isMaintenanceActive(item, now);

  return (
    <article className={noticeGrid(isMobile)}>
      <span className="flex items-center gap-1.5 self-start whitespace-nowrap text-maintenance">
        <LuWrench aria-hidden className="size-3.5" />
        {isActive ? "Maintenance now" : "Planned maintenance"}
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="font-medium">{item.title}</h3>
        <p className="text-muted">
          <time dateTime={new Date(item.startsAt).toISOString()}>{timeRange(item)}</time>
          {item.components.length > 0 && `, affects ${item.components.join(" and ")}`}
        </p>
        {isActive && <ProgressTrack start={item.startsAt} end={item.endsAt} now={now} className="mt-1.5 max-w-80" />}
      </div>
      <span className={isMobile ? "text-muted" : "text-right text-muted"}>
        {isActive ? "Ends in" : "Starts in"}{" "}
        <span className="text-ink">{formatRemaining((isActive ? item.endsAt : item.startsAt) - now)}</span>
      </span>
    </article>
  );
}
