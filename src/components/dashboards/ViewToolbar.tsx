import { Button, Dropdown, Segmented, Tooltip } from "antd";
import { LuChevronDown, LuRefreshCw, LuTv } from "react-icons/lu";
import { useNavigate, useParams } from "react-router";
import { StatusDot } from "@/components/ui/StatusDot";
import { DASHBOARD_RANGES, REFRESH_OPTIONS, type RefreshValue } from "@/lib/dashboards";
import { paths } from "@/lib/paths";
import type { Dashboard, DashboardRange } from "@/types/dashboard";
import { DashboardStatusLine } from "./DashboardStatusLine";

type ViewToolbarProps = {
  dashboard: Dashboard;
  range: DashboardRange;
  onRangeChange: (range: DashboardRange) => void;
  refresh: RefreshValue;
  onRefreshChange: (refresh: RefreshValue) => void;
  onRefreshNow: () => void;
  refreshedAt: number;
};

const REFRESH_NOW_KEY = "now";

const REFRESH_ITEMS = [
  { key: REFRESH_NOW_KEY, icon: <LuRefreshCw />, label: "Refresh now" },
  { type: "divider" as const },
  {
    type: "group" as const,
    label: "Auto-refresh",
    children: REFRESH_OPTIONS.map(({ value, label }) => ({ key: value, label })),
  },
];

export function ViewToolbar({
  dashboard,
  range,
  onRangeChange,
  refresh,
  onRefreshChange,
  onRefreshNow,
  refreshedAt,
}: ViewToolbarProps) {
  const navigate = useNavigate();
  const { orgSlug = "" } = useParams();
  const isLive = refresh !== "off";

  function handleRefreshMenu(key: string) {
    if (key === REFRESH_NOW_KEY) onRefreshNow();
    else onRefreshChange(key as RefreshValue);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-2.5 border-b border-line bg-card p-3">
      <Segmented
        aria-label="Time range"
        value={range}
        onChange={onRangeChange}
        options={DASHBOARD_RANGES}
        className="font-mono"
      />
      <Dropdown
        trigger={["click"]}
        menu={{
          items: REFRESH_ITEMS,
          selectable: true,
          selectedKeys: [refresh],
          onClick: ({ key }) => handleRefreshMenu(key),
        }}
      >
        <Button aria-label={`Auto-refresh ${isLive ? `every ${refresh}` : "off"}`}>
          {isLive ? <StatusDot fill="bg-up" className="animate-pulse" /> : <LuRefreshCw aria-hidden />}
          <span className="font-mono text-xs">{isLive ? refresh : "Off"}</span>
          <LuChevronDown aria-hidden className="size-3 text-subtle" />
        </Button>
      </Dropdown>
      <div className="flex items-center gap-3 max-lg:w-full max-lg:justify-between lg:ml-auto">
        <DashboardStatusLine project={dashboard.project} refreshedAt={refreshedAt} />
        <Tooltip title="TV mode">
          <Button
            aria-label="Open TV mode"
            icon={<LuTv />}
            onClick={() => navigate({ pathname: paths.dashboardTv(orgSlug, dashboard.id), search: `?range=${range}` })}
          />
        </Tooltip>
      </div>
    </div>
  );
}
