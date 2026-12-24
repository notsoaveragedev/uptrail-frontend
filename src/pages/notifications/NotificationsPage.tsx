import { useQuery } from "@tanstack/react-query";
import { Button } from "antd";
import { useState } from "react";
import { LuBellOff, LuCheckCheck, LuMail, LuMailOpen, LuSettings2 } from "react-icons/lu";
import { useNavigate, useParams } from "react-router";
import { notificationsQuery } from "@/api/notifications";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { NotificationDays } from "@/components/notifications/NotificationDays";
import { NotificationLedger } from "@/components/notifications/NotificationLedger";
import { NotificationsToolbar } from "@/components/notifications/NotificationsToolbar";
import { RowsSkeleton } from "@/components/settings/RowsSkeleton";
import { SettingsFrame } from "@/components/settings/SettingsFrame";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { SelectionBar } from "@/components/ui/SelectionBar";
import { useFilterParams } from "@/hooks/useFilterParams";
import { useNotificationActions } from "@/hooks/useNotificationActions";
import { useNotificationKeys } from "@/hooks/useNotificationKeys";
import { useNow } from "@/hooks/useNow";
import { groupByDay } from "@/lib/dates";
import { filterNotifications, NOTIFICATION_FILTER_KEYS, readNotificationFilters } from "@/lib/notifications";
import { paths } from "@/lib/paths";
import type { AppNotification } from "@/types/workspace";

export function NotificationsPage() {
  const { orgSlug = "" } = useParams();
  const { data: notifications } = useQuery(notificationsQuery(orgSlug));

  return (
    <>
      <title>Notifications · Uptrail</title>
      {notifications ? (
        <NotificationsView notifications={notifications} />
      ) : (
        <div className="flex flex-col gap-4">
          <PageHeader title="Notifications" meta="Loading your notifications" />
          <SettingsFrame title="Loading notifications">
            <RowsSkeleton rows={9} rowClassName="h-16" />
          </SettingsFrame>
        </div>
      )}
    </>
  );
}

function NotificationsView({ notifications }: { notifications: AppNotification[] }) {
  const navigate = useNavigate();
  const now = useNow(60_000);
  const { setRead, markAllRead, open } = useNotificationActions();
  const { filters, hasFilters, setParam, clear } = useFilterParams(NOTIFICATION_FILTER_KEYS, readNotificationFilters);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const unread = notifications.filter((item) => item.isUnread);
  const visible = filterNotifications(notifications, filters);
  const visibleUnread = visible.filter((item) => item.isUnread);
  const days = groupByDay(visible, (item) => item.at, now);
  const selected = visible.filter((item) => selectedIds.includes(item.id));

  const toggleRead = (item: AppNotification) => setRead([item], !item.isUnread);
  useNotificationKeys(
    days.flatMap((day) => day.items),
    toggleRead,
  );

  function toggleSelected(id: string, isSelected: boolean) {
    setSelectedIds((ids) => (isSelected ? [...ids, id] : ids.filter((item) => item !== id)));
  }

  function markSelected(isUnread: boolean) {
    setRead(selected, isUnread);
    setSelectedIds([]);
  }

  return (
    <div className="flex flex-col gap-4 pb-20">
      <PageHeader
        title="Notifications"
        meta={unread.length > 0 ? `${unread.length} unread` : "You've read everything."}
        actions={
          <>
            <Button icon={<LuSettings2 />} onClick={() => navigate(paths.account("notifications"))}>
              Preferences
            </Button>
            <Button
              icon={<LuCheckCheck />}
              disabled={visibleUnread.length === 0}
              onClick={() => markAllRead(visibleUnread)}
            >
              {hasFilters && visibleUnread.length > 0 ? `Mark ${visibleUnread.length} read` : "Mark all read"}
            </Button>
          </>
        }
      />
      <SettingsFrame title="All notifications">
        <NotificationsToolbar notifications={notifications} unreadCount={unread.length} />
        <SectionErrorBoundary>
          <NotificationDays
            items={filterNotifications(notifications, { ...filters, day: null })}
            now={now}
            selectedDay={filters.day}
            onSelect={(day) => setParam("day", day)}
          />
          {visible.length > 0 ? (
            <NotificationLedger
              days={days}
              selectedIds={selected.map((item) => item.id)}
              onSelect={toggleSelected}
              onOpen={open}
              onToggleRead={toggleRead}
            />
          ) : (
            <NothingToShow isCaughtUp={unread.length === 0 && filters.isUnreadOnly} onClear={clear} />
          )}
        </SectionErrorBoundary>
        {visible.length > 0 && (
          <p className="flex items-center gap-1.5 border-t border-line px-4 py-2.5 text-xs text-muted max-md:hidden pointer-coarse:hidden">
            <kbd className="kbd">J</kbd>
            <kbd className="kbd">K</kbd> move
            <kbd className="kbd ml-3">↵</kbd> open
            <kbd className="kbd ml-3">E</kbd> mark read or unread
          </p>
        )}
      </SettingsFrame>
      <SelectionBar count={selected.length} onClear={() => setSelectedIds([])}>
        <Button type="text" icon={<LuMailOpen />} onClick={() => markSelected(false)}>
          Mark read
        </Button>
        <Button type="text" icon={<LuMail />} onClick={() => markSelected(true)}>
          Mark unread
        </Button>
      </SelectionBar>
    </div>
  );
}

function NothingToShow({ isCaughtUp, onClear }: { isCaughtUp: boolean; onClear: () => void }) {
  if (!isCaughtUp) {
    return <EmptyState icon={<LuBellOff />} title="No notifications match these filters" onClear={onClear} />;
  }
  return (
    <EmptyState
      icon={<LuCheckCheck />}
      title="You're all caught up"
      description="New alerts and incident updates show up here."
      action={<Button onClick={onClear}>Show all</Button>}
    />
  );
}
