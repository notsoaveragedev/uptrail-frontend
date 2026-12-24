import { Button, Checkbox, Tooltip } from "antd";
import { LuMail, LuMailOpen } from "react-icons/lu";
import { formatDateTime, formatTime } from "@/lib/format";
import { projectLabel } from "@/lib/monitors";
import type { AppNotification } from "@/types/workspace";
import { NotificationIcon } from "./NotificationIcon";

type NotificationRowProps = {
  item: AppNotification;
  isSelected: boolean;
  isSelecting: boolean;
  onSelect: (isSelected: boolean) => void;
  onOpen: () => void;
  onToggleRead: () => void;
};

export function NotificationRow({
  item,
  isSelected,
  isSelecting,
  onSelect,
  onOpen,
  onToggleRead,
}: NotificationRowProps) {
  return (
    <li
      className={`group relative flex items-start gap-3 px-4 py-3 transition-colors focus-within:bg-hover hover:bg-hover ${isSelected ? "bg-hover" : ""}`}
    >
      <Checkbox
        aria-label={`Select ${item.title}`}
        checked={isSelected}
        onChange={(event) => onSelect(event.target.checked)}
        className={`relative z-1 ${isSelecting ? "" : "row-actions"}`}
      />
      <Tooltip title={formatDateTime(item.at)}>
        <time
          dateTime={new Date(item.at).toISOString()}
          className="w-10 shrink-0 font-mono text-xs leading-5 text-muted"
        >
          {formatTime(item.at)}
        </time>
      </Tooltip>
      <span className="mt-0.5">
        <NotificationIcon type={item.type} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <button
          type="button"
          data-notification={item.id}
          onClick={onOpen}
          className={`cursor-pointer text-left outline-none before:absolute before:inset-0 focus-visible:before:shadow-[inset_0_0_0_2px_var(--accent)] ${item.isUnread ? "font-medium text-ink" : "text-muted"}`}
        >
          {item.title}
          {item.isUnread && (
            <span className="ml-2 inline-block size-1.5 rounded-full bg-accent align-middle">
              <span className="sr-only">, unread</span>
            </span>
          )}
        </button>
        <span className="text-xs text-muted">
          {item.detail}
          {item.project && <span className="block lg:hidden">{projectLabel(item.project)}</span>}
        </span>
      </div>
      {item.project && (
        <span className="w-28 shrink-0 truncate text-xs leading-5 text-muted max-lg:hidden">
          {projectLabel(item.project)}
        </span>
      )}
      <Tooltip title={item.isUnread ? "Mark as read" : "Mark as unread"}>
        <Button
          size="small"
          type="text"
          aria-label={item.isUnread ? `Mark ${item.title} as read` : `Mark ${item.title} as unread`}
          icon={item.isUnread ? <LuMailOpen /> : <LuMail />}
          onClick={onToggleRead}
          className="row-actions relative z-1"
        />
      </Tooltip>
    </li>
  );
}
