import { Table, type TableColumnsType } from "antd";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { DayStrip } from "@/components/public-status/DayStrip";
import { UptimeValue } from "@/components/monitors/UptimeValue";
import type { PageWithSnapshot } from "@/hooks/useStatusSnapshots";
import { isRowControl } from "@/lib/dom";
import { formatDay } from "@/lib/format";
import { usePermission } from "@/hooks/usePermission";
import { paths } from "@/lib/paths";
import {
  allComponents,
  allIncidents,
  dayIncidentText,
  DESKTOP_STRIP_DAYS,
  snapshotDays,
  snapshotUptime,
  worstStatus,
} from "@/lib/publicStatus";
import type { StatusPage } from "@/types/statusPage";
import { OverallStatusLabel } from "./OverallStatusLabel";
import { PageMenu } from "./PageMenu";
import { PageTitle } from "./PageTitle";
import { PublishedLabel } from "./PublishedLabel";
import { SubscriberCount } from "./SubscriberCount";

type StatusPagesTableProps = { rows: PageWithSnapshot[]; onDelete: (page: StatusPage) => void };

export function StatusPagesTable({ rows, onDelete }: StatusPagesTableProps) {
  const navigate = useNavigate();
  const canEdit = usePermission("statuspage:edit").allowed;
  const { orgSlug = "" } = useParams();
  const [cursorDay, setCursorDay] = useState<number | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = rows.find(({ page }) => page.id === activeId)?.snapshot;
  const activeDay = active && cursorDay !== null ? snapshotDays(active)[cursorDay] : undefined;

  const columns: TableColumnsType<PageWithSnapshot> = [
    { title: "Page", key: "page", width: 272, render: (_, { page }) => <PageTitle page={page} /> },
    {
      title: "Showing now",
      key: "status",
      width: 152,
      render: (_, { snapshot }) => <OverallStatusLabel status={snapshot.overall} />,
    },
    {
      title:
        active && activeDay ? (
          <span className="block truncate font-normal text-ink">
            <span className="font-mono">{formatDay(activeDay.date)}</span>
            <span className="ml-3">{dayIncidentText(activeDay, allIncidents(active))}</span>
          </span>
        ) : (
          <span className="flex justify-between">
            <span>Last 90 days</span>
            <span>Today</span>
          </span>
        ),
      key: "days",
      render: (_, { page, snapshot }, index) => (
        <div onPointerLeave={(event) => event.pointerType === "mouse" && setCursorDay(null)}>
          <DayStrip
            days={snapshotDays(snapshot)}
            incidents={allIncidents(snapshot)}
            label={`${page.title}, daily uptime`}
            cursor={{ day: cursorDay, onChange: setCursorDay }}
            liveStatus={worstStatus(allComponents(snapshot))}
            delayMs={Math.min(index * 20, 200)}
          />
        </div>
      ),
    },
    {
      title: cursorDay === null ? "Uptime" : "That day",
      key: "uptime",
      width: 96,
      align: "right",
      render: (_, { snapshot }) => (
        <UptimeValue
          value={
            cursorDay === null
              ? snapshotUptime(snapshot, DESKTOP_STRIP_DAYS)
              : snapshotDays(snapshot)[cursorDay]?.uptime
          }
        />
      ),
    },
    {
      title: "Subscribers",
      key: "subscribers",
      width: 112,
      align: "right",
      render: (_, { page }) => <SubscriberCount pageId={page.id} />,
    },
    {
      title: "Visibility",
      key: "published",
      width: 116,
      render: (_, { page }) => <PublishedLabel isPublished={page.published} />,
    },
    {
      title: <span className="sr-only">Actions</span>,
      key: "actions",
      width: 56,
      render: (_, { page, snapshot }) => <PageMenu page={page} status={snapshot.overall} onDelete={onDelete} />,
    },
  ];

  return (
    <div data-ruler>
      <Table
        rowKey={({ page }) => page.id}
        columns={columns}
        dataSource={rows}
        tableLayout="fixed"
        scroll={{ x: 1040 }}
        pagination={false}
        className="[&_tbody>tr:last-child>td]:border-b-0!"
        rowClassName={`group h-18 ${canEdit ? "cursor-pointer" : ""}`}
        onRow={({ page }) => ({
          onMouseEnter: () => setActiveId(page.id),
          onFocus: () => setActiveId(page.id),
          onClick: (event) => {
            if (canEdit && !isRowControl(event.target)) navigate(paths.statusPageEdit(orgSlug, page.id));
          },
        })}
      />
    </div>
  );
}
