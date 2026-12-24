import { Table, Tooltip, type TableColumnsType } from "antd";
import { useState } from "react";
import { LuGlobe } from "react-icons/lu";
import { MonitorNames } from "@/components/incidents/MonitorNames";
import { isRowControl } from "@/lib/dom";
import { formatDay } from "@/lib/format";
import { nextStart } from "@/lib/maintenance";
import { clashesFor, laneRuns, maintenanceLane, rhythmText } from "@/lib/maintenanceLane";
import type { MaintenancePhase, MaintenanceWindow } from "@/types/maintenance";
import type { Monitor } from "@/types/monitor";
import { MaintenanceMenu, type WindowHandlers } from "./MaintenanceMenu";
import { RhythmHeader } from "./RhythmHeader";
import { RhythmLane } from "./RhythmLane";
import { WindowTitle } from "./WindowTitle";
import { WindowWhen } from "./WindowWhen";

type MaintenanceTableProps = WindowHandlers & {
  windows: MaintenanceWindow[];
  allWindows: MaintenanceWindow[];
  monitors: Monitor[];
  phase: MaintenancePhase;
  now: number;
};

const STAGGERED_ROWS = 10;

export function MaintenanceTable({
  windows,
  allWindows,
  monitors,
  phase,
  now,
  onEdit,
  onDuplicate,
}: MaintenanceTableProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = windows.find((entry) => entry.id === activeId);
  const lane = maintenanceLane(phase, now);

  const columns: TableColumnsType<MaintenanceWindow> = [
    {
      title: "Window",
      key: "title",
      render: (_, entry) => <WindowTitle entry={entry} clashes={clashesFor(entry, allWindows, now)} onEdit={onEdit} />,
    },
    { title: "When", key: "when", width: 212, render: (_, entry) => <WindowWhen entry={entry} now={now} /> },
    {
      title: <RhythmHeader lane={lane} now={now} readout={active && rhythmText(active, now)} />,
      key: "lane",
      width: 392,
      onCell: () => ({ className: "relative" }),
      render: (_, entry, index) => {
        const start = nextStart(entry, now);
        return (
          <span className="absolute inset-x-4 inset-y-0">
            <RhythmLane
              lane={lane}
              runs={laneRuns(entry, clashesFor(entry, allWindows, now), lane)}
              label={rhythmText(entry, now)}
              fill={phase === "past" ? "bg-paused" : undefined}
              delayMs={Math.min(index, STAGGERED_ROWS) * 20}
            />
            {start >= lane.end && (
              <span className="absolute top-1/2 right-1.5 -translate-y-1/2 bg-card px-1 font-mono text-xs text-muted">
                {formatDay(start)} →
              </span>
            )}
          </span>
        );
      },
    },
    {
      title: "Monitors",
      key: "monitors",
      width: 172,
      render: (_, entry) => <MonitorNames monitorIds={entry.monitorIds} monitors={monitors} />,
    },
    {
      title: <span className="sr-only">Status page</span>,
      key: "public",
      width: 40,
      render: (_, entry) =>
        entry.showOnStatusPage && (
          <Tooltip title="Shown on the status page">
            <LuGlobe aria-label="Shown on the status page" className="size-3.5 text-muted" />
          </Tooltip>
        ),
    },
    {
      title: <span className="sr-only">Actions</span>,
      key: "actions",
      width: 56,
      render: (_, entry) => (
        <MaintenanceMenu entry={entry} onEdit={onEdit} onDuplicate={onDuplicate} className="row-actions" />
      ),
    },
  ];

  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={windows}
      tableLayout="fixed"
      scroll={{ x: 1080 }}
      rowClassName="group cursor-pointer"
      onRow={(entry) => ({
        onMouseEnter: () => setActiveId(entry.id),
        onMouseLeave: () => setActiveId(null),
        onFocus: () => setActiveId(entry.id),
        onBlur: () => setActiveId(null),
        onClick: (event) => {
          if (isRowControl(event.target)) return;
          onEdit(entry);
        },
      })}
      pagination={{ pageSize: 15, showSizeChanger: false, hideOnSinglePage: true }}
      className="[&_.ant-table-pagination]:px-4"
    />
  );
}
