import { dayParam, dayStacks, NOTIFICATION_META } from "@/lib/notifications";
import { formatDay, plural } from "@/lib/format";
import { STATUS_FILL } from "@/lib/status";
import type { AppNotification } from "@/types/workspace";

type NotificationDaysProps = {
  items: AppNotification[];
  now: number;
  selectedDay: number | null;
  onSelect: (day: string | null) => void;
};

export function NotificationDays({ items, now, selectedDay, onSelect }: NotificationDaysProps) {
  const stacks = dayStacks(items, now);

  return (
    <div role="group" aria-label="Show one day" className="flex border-b border-line px-1 md:px-0">
      {stacks.map(({ day, items: dayItems }, index) => {
        const isSelected = day === selectedDay;
        const unreadCount = dayItems.filter((item) => item.isUnread).length;
        const isToday = index === stacks.length - 1;
        return (
          <button
            key={day}
            type="button"
            disabled={dayItems.length === 0 && !isSelected}
            aria-pressed={isSelected}
            aria-label={`${formatDay(day)}, ${plural(dayItems.length, "notification")}, ${unreadCount} unread`}
            onClick={() => onSelect(isSelected ? null : dayParam(day))}
            className={`relative flex min-w-0 flex-1 flex-col items-center justify-end gap-2 pt-4 pb-2 transition-colors enabled:cursor-pointer enabled:hover:bg-hover md:border-l md:border-line md:first:border-l-0 ${isSelected ? "bg-hover" : ""}`}
          >
            <span
              aria-hidden
              className={`skyline-bar flex min-h-20 flex-col-reverse items-center gap-0.5 transition-opacity ${selectedDay !== null && !isSelected ? "opacity-30" : ""}`}
              style={{ animationDelay: `${index * 15}ms` }}
            >
              {dayItems.map((item) => (
                <DayMark key={item.id} item={item} />
              ))}
              {dayItems.length === 0 && <span className="h-px w-3 bg-line-strong md:w-5" />}
            </span>
            <span
              aria-hidden
              className={`font-mono text-xs whitespace-nowrap ${isToday || isSelected ? "font-medium text-ink" : "text-muted"}`}
            >
              <span className="max-lg:hidden">{isToday ? "Today" : formatDay(day)}</span>
              <span className="lg:hidden">{new Date(day).getDate()}</span>
            </span>
            {isSelected && <span aria-hidden className="absolute inset-x-0 -bottom-px h-0.5 bg-ink" />}
          </button>
        );
      })}
    </div>
  );
}

function DayMark({ item }: { item: AppNotification }) {
  const { tone } = NOTIFICATION_META[item.type];
  const fill = tone && tone !== "info" ? STATUS_FILL[tone] : "bg-muted";
  return <span className={`h-2.5 w-3 rounded-xs md:w-5 ${fill} ${item.isUnread ? "" : "opacity-35"}`} />;
}
