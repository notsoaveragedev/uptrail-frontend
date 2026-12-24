import { TimeAgo } from "@/components/monitors/TimeAgo";
import type { AppNotification } from "@/types/workspace";
import { NotificationIcon } from "./NotificationIcon";

type NotificationMenuItemProps = { item: AppNotification; onOpen: () => void };

export function NotificationMenuItem({ item, onOpen }: NotificationMenuItemProps) {
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-hover"
      >
        <span className="mt-0.5">
          <NotificationIcon type={item.type} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className={`truncate ${item.isUnread ? "font-medium text-ink" : "text-muted"}`}>
            {item.title}
            {item.isUnread && <span className="sr-only">, unread</span>}
          </span>
          <span className="truncate text-xs text-muted">{item.detail}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2 font-mono text-xs leading-5 text-muted">
          <TimeAgo timestamp={item.at} intervalMs={60_000} />
          <span aria-hidden className={`size-1.5 rounded-full ${item.isUnread ? "bg-accent" : ""}`} />
        </span>
      </button>
    </li>
  );
}
