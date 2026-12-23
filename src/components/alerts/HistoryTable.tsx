import { Table, type TableColumnsType } from "antd";
import { Link, useParams } from "react-router";
import { isRowControl } from "@/lib/dom";
import { formatDateTime } from "@/lib/format";
import { paths } from "@/lib/paths";
import type { AlertChannel, AlertEvent, AlertRule } from "@/types/alerts";
import type { Monitor } from "@/types/monitor";
import { AcknowledgeCell } from "./AcknowledgeCell";
import { DeliveryIcons } from "./DeliveryIcons";
import { EventStatus } from "./EventStatus";

type HistoryTableProps = {
  events: AlertEvent[];
  rules: AlertRule[];
  channels: AlertChannel[];
  monitors: Monitor[];
  onOpen: (eventId: string) => void;
};

const PAGE_SIZE = 15;

export function HistoryTable({ events, rules, channels, monitors, onOpen }: HistoryTableProps) {
  const { orgSlug = "" } = useParams();
  const ruleById = new Map(rules.map((rule) => [rule.id, rule]));
  const monitorById = new Map(monitors.map((monitor) => [monitor.id, monitor]));

  const columns: TableColumnsType<AlertEvent> = [
    {
      title: "Fired",
      key: "fired",
      width: 128,
      render: (_, event) => <span className="font-mono text-xs">{formatDateTime(event.firedAt)}</span>,
    },
    {
      title: "Alert",
      key: "rule",
      render: (_, event) => {
        const monitor = event.monitorId ? monitorById.get(event.monitorId) : undefined;
        return (
          <span className="flex min-w-0 flex-col items-start">
            <button
              type="button"
              onClick={() => onOpen(event.id)}
              className="max-w-full cursor-pointer truncate font-medium text-ink hover:underline"
            >
              {ruleById.get(event.ruleId)?.name ?? "Deleted rule"}
            </button>
            {monitor && (
              <Link
                to={paths.monitor(orgSlug, monitor.id)}
                className="max-w-full truncate text-xs text-muted hover:text-ink hover:underline"
              >
                {monitor.name}
              </Link>
            )}
          </span>
        );
      },
    },
    {
      title: "Status",
      key: "status",
      width: 148,
      render: (_, event) => <EventStatus event={event} />,
    },
    {
      title: "Sent to",
      key: "delivered",
      width: 104,
      render: (_, event) => <DeliveryIcons deliveries={event.deliveries} channels={channels} />,
    },
    {
      title: "Acknowledged",
      key: "ack",
      width: 184,
      render: (_, event) => <AcknowledgeCell event={event} />,
    },
    {
      title: "Incident",
      key: "incident",
      width: 92,
      render: (_, event) =>
        event.incidentId ? (
          <Link
            to={paths.incident(orgSlug, event.incidentId)}
            className="font-mono text-xs text-muted hover:text-ink hover:underline"
          >
            {event.incidentId}
          </Link>
        ) : (
          <span className="text-subtle">—</span>
        ),
    },
  ];

  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={events}
      tableLayout="fixed"
      scroll={{ x: 860 }}
      rowClassName="cursor-pointer"
      onRow={(event) => ({
        onClick: (clickEvent) => {
          if (isRowControl(clickEvent.target)) return;
          onOpen(event.id);
        },
      })}
      pagination={{
        pageSize: PAGE_SIZE,
        showSizeChanger: false,
        hideOnSinglePage: true,
        showTotal: (total, [from, to]) => (
          <span className="text-muted">
            Showing{" "}
            <span className="font-mono text-ink">
              {from}–{to}
            </span>{" "}
            of <span className="font-mono text-ink">{total}</span>
          </span>
        ),
      }}
      className="[&_.ant-table-pagination]:px-4"
    />
  );
}
