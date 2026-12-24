import { lanePercent } from "@/lib/incidentLane";
import { laneDayLabels } from "@/lib/maintenanceLane";
import { isDelivered, PREFERENCE_CHANNELS, REPLAY_DAYS, replayWindow } from "@/lib/notifications";
import type { NotificationPreference } from "@/types/account";
import type { AppNotification, NotificationType } from "@/types/workspace";

type NotificationReplayProps = {
  events: AppNotification[];
  saved: NotificationPreference[];
  draft: NotificationPreference[];
  activeType: NotificationType | null;
  now: number;
};

export function NotificationReplay({ events, saved, draft, activeType, now }: NotificationReplayProps) {
  const lane = replayWindow(now);

  return (
    <div className="flex flex-col gap-3 border-b border-line px-4 py-4 md:px-5">
      <p className="text-muted">
        <span className="font-medium text-ink">Last {REPLAY_DAYS} days with these settings.</span> Short marks are
        events you wouldn't hear about.
      </p>
      {PREFERENCE_CHANNELS.map(({ key, label }) => {
        const count = events.filter((event) => isDelivered(event, draft, key)).length;
        return (
          <div key={key} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-end gap-3">
            <span className="text-xs text-muted">
              {label} <span className="font-mono text-ink">{count}</span>
              <span className="text-subtle"> of {events.length}</span>
            </span>
            <span
              role="img"
              aria-label={`${label}: ${count} of ${events.length} events in the last ${REPLAY_DAYS} days`}
              className="phase-bar relative h-7 border-b border-line"
            >
              {events.map((event) => {
                const isOn = isDelivered(event, draft, key);
                const isChanged = isOn !== isDelivered(event, saved, key);
                const isDimmed = activeType !== null && activeType !== event.type;
                return (
                  <span
                    key={event.id}
                    style={{ left: `${lanePercent(event.at, lane)}%` }}
                    className={`absolute bottom-0 w-1 -translate-x-full rounded-xs transition-[height,opacity] duration-150 ${isOn ? "h-full" : "h-1.5"} ${markColor(isOn, isChanged)} ${isDimmed ? "opacity-20" : ""}`}
                  />
                );
              })}
            </span>
          </div>
        );
      })}
      <div aria-hidden className="ml-[6.25rem] flex justify-between font-mono text-caps text-subtle">
        {laneDayLabels(lane, now).map(({ day, label }) => (
          <span key={day}>{label}</span>
        ))}
        <span>Now</span>
      </div>
    </div>
  );
}

function markColor(isOn: boolean, isChanged: boolean) {
  if (isChanged) return "bg-accent";
  return isOn ? "bg-ink" : "bg-line-strong";
}
