import { Table, Tooltip, type TableColumnsType, type TableRef } from "antd";
import { useEffect, useRef } from "react";
import { startOfDay } from "@/lib/dates";
import { isRowControl, rootFontSize } from "@/lib/dom";
import { formatClock, formatDateTime, formatDay } from "@/lib/format";
import { projectLabel } from "@/lib/monitors";
import type { AuditEvent } from "@/types/audit";
import { AuditActor } from "./AuditActor";
import { AuditChange } from "./AuditChange";
import { AuditSentence } from "./AuditSentence";

type AuditTableProps = {
  events: AuditEvent[];
  activeId: string | null;
  onOpen: (id: string) => void;
};

export function AuditTable({ events, activeId, onOpen }: AuditTableProps) {
  const tableRef = useRef<TableRef>(null);

  useEffect(() => {
    if (activeId) tableRef.current?.scrollTo({ key: activeId });
  }, [activeId]);

  function isFirstOfDay(index: number) {
    return index === 0 || startOfDay(events[index - 1].at) !== startOfDay(events[index].at);
  }

  const columns: TableColumnsType<AuditEvent> = [
    {
      title: "Time",
      key: "time",
      width: 152,
      render: (_, event, index) => (
        <Tooltip title={formatDateTime(event.at)} mouseEnterDelay={0.4}>
          <span className="grid grid-cols-[3.25rem_auto] justify-start font-mono text-xs">
            <span className="text-ink">{isFirstOfDay(index) && formatDay(event.at)}</span>
            <span className="text-muted">{formatClock(event.at)}</span>
          </span>
        </Tooltip>
      ),
    },
    { title: "Who", key: "actor", width: 184, render: (_, event) => <AuditActor actor={event.actor} /> },
    {
      title: "What happened",
      key: "what",
      render: (_, event) => (
        <span className="flex min-w-0 items-baseline gap-2">
          <AuditSentence event={event} onOpen={onOpen} />
          {event.project && <span className="shrink-0 text-xs text-muted">in {projectLabel(event.project)}</span>}
        </span>
      ),
    },
    { title: "Change", key: "change", width: 312, render: (_, event) => <AuditChange event={event} /> },
    {
      title: "IP address",
      key: "ip",
      width: 128,
      render: (_, event) => <span className="font-mono text-xs text-muted">{event.ip ?? "None"}</span>,
    },
  ];

  return (
    <Table
      virtual
      ref={tableRef}
      rowKey="id"
      size="small"
      columns={columns}
      dataSource={events}
      scroll={{ x: 1080, y: 36 * rootFontSize() }}
      pagination={false}
      className="[&_.ant-table-cell:first-child]:pl-4!"
      rowClassName={(event) => `cursor-pointer ${event.id === activeId ? "[&>.ant-table-cell]:bg-hover!" : ""}`}
      onRow={(event) => ({
        onClick: (click) => {
          if (!isRowControl(click.target)) onOpen(event.id);
        },
      })}
    />
  );
}
