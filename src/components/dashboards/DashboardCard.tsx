import { Button, Dropdown } from "antd";
import type { ReactNode } from "react";
import { LuCopy, LuDownload, LuEllipsis, LuExternalLink, LuTrash2 } from "react-icons/lu";
import { Link, useParams } from "react-router";
import { dashboardStats, editedAgo, layoutFor } from "@/lib/dashboards";
import { formatUptime, latencyText, plural } from "@/lib/format";
import { projectLabel } from "@/lib/monitors";
import { paths } from "@/lib/paths";
import { latencyTone, STATUS_RANK, uptimeTone } from "@/lib/status";
import type { Dashboard } from "@/types/dashboard";
import type { Monitor } from "@/types/monitor";
import { DashboardThumbnail } from "./DashboardThumbnail";

type DashboardCardProps = {
  dashboard: Dashboard;
  monitors: Monitor[];
  now: number;
  actions: {
    open: (dashboard: Dashboard) => void;
    clone: (dashboard: Dashboard) => void;
    exportJson: (dashboard: Dashboard) => void;
    remove: (dashboard: Dashboard) => void;
  };
};

function worstStatuses(monitors: Monitor[], project: string) {
  return monitors
    .filter((monitor) => monitor.project === project)
    .map((monitor) => monitor.status)
    .sort((a, b) => STATUS_RANK[a] - STATUS_RANK[b]);
}

export function DashboardCard({ dashboard, monitors, now, actions }: DashboardCardProps) {
  const { orgSlug = "" } = useParams();
  const { uptime, p95, down } = dashboardStats(monitors, dashboard.project);

  const items = [
    { key: "open", icon: <LuExternalLink />, label: "Open", onClick: () => actions.open(dashboard) },
    { key: "clone", icon: <LuCopy />, label: "Clone", onClick: () => actions.clone(dashboard) },
    { key: "export", icon: <LuDownload />, label: "Export JSON", onClick: () => actions.exportJson(dashboard) },
    { type: "divider" as const },
    { key: "delete", icon: <LuTrash2 />, label: "Delete", danger: true, onClick: () => actions.remove(dashboard) },
  ];

  return (
    <li className="relative flex flex-col border-r border-b border-line bg-card">
      <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-3">
        <div className="min-w-0">
          <h2 className="truncate text-md font-medium">
            <Link
              to={paths.dashboard(orgSlug, dashboard.id)}
              className="peer text-ink outline-none after:absolute after:inset-0 after:transition-colors hover:text-ink hover:after:bg-ink/3 focus-visible:after:shadow-[inset_0_0_0_2px_var(--accent)]"
            >
              {dashboard.name}
            </Link>
          </h2>
          <p className="truncate text-xs text-muted">
            {projectLabel(dashboard.project)}, {plural(dashboard.widgets.length, "widget")}
          </p>
        </div>
        <Dropdown trigger={["click"]} menu={{ items }} placement="bottomRight">
          <Button
            size="small"
            type="text"
            aria-label={`Actions for ${dashboard.name}`}
            icon={<LuEllipsis />}
            className="z-1"
          />
        </Dropdown>
      </div>
      <div className="grid-lines border-y border-line bg-panel px-4 py-3">
        <DashboardThumbnail
          layout={layoutFor(dashboard, "lg")}
          widgets={dashboard.widgets}
          statuses={worstStatuses(monitors, dashboard.project)}
        />
      </div>
      <dl className="grid grid-cols-3 divide-x divide-line border-b border-line">
        <Stat label="Uptime" tone={uptimeTone(uptime)}>
          {formatUptime(uptime)}
        </Stat>
        <Stat label="p95" tone={p95 === null ? "text-subtle" : latencyTone(p95)}>
          {p95 === null ? "—" : latencyText(p95)}
        </Stat>
        <Stat label="Down" tone={down > 0 ? "text-down" : "text-ink"}>
          {down}
        </Stat>
      </dl>
      <p className="px-4 py-2.5 text-xs text-muted">
        Edited by {dashboard.updatedBy}, {editedAgo(dashboard.updatedAt, now)}
      </p>
    </li>
  );
}

function Stat({ label, tone, children }: { label: string; tone: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 px-4 py-2.5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={`text-md font-medium tracking-tight ${tone}`}>{children}</dd>
    </div>
  );
}
