import { FacetFilter } from "@/components/monitors-list/FacetFilter";
import { ListTabs } from "@/components/ui/ListTabs";
import { ResetFiltersButton } from "@/components/ui/ResetFiltersButton";
import { ToolbarSearch } from "@/components/ui/ToolbarSearch";
import { useFilterParams } from "@/hooks/useFilterParams";
import { useProjectOptions } from "@/hooks/useProject";
import { countBy } from "@/lib/list";
import {
  NOTIFICATION_FILTER_KEYS,
  NOTIFICATION_META,
  NOTIFICATION_TYPES,
  readNotificationFilters,
} from "@/lib/notifications";
import type { AppNotification } from "@/types/workspace";
import { NotificationIcon } from "./NotificationIcon";

type NotificationsToolbarProps = { notifications: AppNotification[]; unreadCount: number };

export function NotificationsToolbar({ notifications, unreadCount }: NotificationsToolbarProps) {
  const projectOptions = useProjectOptions();
  const { filters, hasFilters, setParam, clear } = useFilterParams(NOTIFICATION_FILTER_KEYS, readNotificationFilters);
  const typeCounts = countBy(notifications, (item) => item.type);
  const projectCounts = countBy(notifications, (item) => item.project ?? []);

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
      <ListTabs
        label="Show"
        value={filters.isUnreadOnly ? "unread" : "all"}
        onChange={(value) => setParam("unread", value === "unread" ? "1" : null)}
        tabs={[
          { value: "all", label: "All", count: notifications.length },
          { value: "unread", label: "Unread", count: unreadCount },
        ]}
      />
      <FacetFilter
        label="Type"
        selected={filters.types}
        onChange={(values) => setParam("type", values)}
        options={NOTIFICATION_TYPES.map((type) => ({
          value: type,
          label: (
            <span className="flex items-center gap-2">
              <NotificationIcon type={type} />
              {NOTIFICATION_META[type].label}
            </span>
          ),
          searchText: NOTIFICATION_META[type].label,
          count: typeCounts[type],
        }))}
      />
      <FacetFilter
        label="Project"
        selected={filters.projects}
        onChange={(values) => setParam("project", values)}
        options={projectOptions.map((project) => ({ ...project, count: projectCounts[project.value] }))}
      />
      <ResetFiltersButton isVisible={hasFilters} onClick={clear} />
      <ToolbarSearch
        label="Search notifications"
        placeholder="Search notifications"
        value={filters.query}
        onChange={(value) => setParam("q", value)}
        className="max-sm:w-full sm:ml-auto"
      />
    </div>
  );
}
