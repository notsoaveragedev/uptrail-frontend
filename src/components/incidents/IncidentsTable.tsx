import { Table, type TableColumnsType } from "antd";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { isRowControl } from "@/lib/dom";
import { incidentPhases, responseScale, responseText, scaleTicks } from "@/lib/incidentPhases";
import { isIncidentOpen } from "@/lib/incidents";
import { paths } from "@/lib/paths";
import type { Incident } from "@/types/incident";
import { IncidentDuration } from "./IncidentDuration";
import { IncidentRowActions } from "./IncidentRowActions";
import { IncidentStatusLabel } from "./IncidentStatusLabel";
import { IncidentTitle } from "./IncidentTitle";
import { IncidentWhen } from "./IncidentWhen";
import { PhaseBar } from "./PhaseBar";
import { ResponseScale } from "./ResponseScale";

type IncidentsTableProps = {
  incidents: Incident[];
  selectedIds: string[];
  onSelect: (ids: string[]) => void;
  now: number;
};

const PAGE_SIZE = 15;
const STAGGERED_ROWS = 10;

export function IncidentsTable({ incidents, selectedIds, onSelect, now }: IncidentsTableProps) {
  const navigate = useNavigate();
  const { orgSlug = "" } = useParams();
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = incidents.find((incident) => incident.id === activeId);
  const scaleMs = responseScale(incidents, now);

  const columns: TableColumnsType<Incident> = [
    {
      title: "Incident",
      key: "incident",
      render: (_, incident) => <IncidentTitle incident={incident} />,
    },
    {
      title: "Status",
      key: "status",
      width: 128,
      render: (_, incident) => <IncidentStatusLabel status={incident.status} />,
    },
    {
      title: <ResponseScale scaleMs={scaleMs} readout={active ? responseText(active, now) : null} />,
      key: "response",
      width: 380,
      onCell: () => ({ className: "relative overflow-hidden" }),
      render: (_, incident, index) => (
        <span className="absolute inset-x-4 inset-y-0 flex items-center">
          {scaleTicks(scaleMs).map((tick) => (
            <span
              key={tick}
              aria-hidden
              className="absolute inset-y-0 w-px bg-line"
              style={{ left: `${(tick / scaleMs) * 100}%` }}
            />
          ))}
          <PhaseBar
            segments={incidentPhases(incident, now)}
            resolvedAt={incident.resolvedAt}
            window={{ start: incident.startedAt, end: incident.startedAt + scaleMs }}
            label={responseText(incident, now)}
            delayMs={Math.min(index, STAGGERED_ROWS) * 20}
            className="h-2 w-full"
          />
        </span>
      ),
    },
    {
      title: "Duration",
      key: "duration",
      width: 108,
      render: (_, incident) => (
        <span className="flex flex-col">
          <span className={`font-mono ${isIncidentOpen(incident) ? "text-down" : "text-ink"}`}>
            <IncidentDuration incident={incident} />
          </span>
          <IncidentWhen incident={incident} />
        </span>
      ),
    },
    {
      title: "Assignee",
      key: "assignee",
      width: 88,
      render: (_, incident) => <PersonAvatar name={incident.assignee} />,
    },
    {
      title: <span className="sr-only">Actions</span>,
      key: "actions",
      width: 88,
      render: (_, incident) => <IncidentRowActions incident={incident} />,
    },
  ];

  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={incidents}
      tableLayout="fixed"
      scroll={{ x: 1060 }}
      rowClassName="group cursor-pointer"
      onRow={(incident) => ({
        onMouseEnter: () => setActiveId(incident.id),
        onMouseLeave: () => setActiveId(null),
        onFocus: () => setActiveId(incident.id),
        onBlur: () => setActiveId(null),
        onClick: (event) => {
          if (isRowControl(event.target)) return;
          navigate(paths.incident(orgSlug, incident.id));
        },
      })}
      rowSelection={{
        selectedRowKeys: selectedIds,
        onChange: (keys) => onSelect(keys as string[]),
        columnWidth: 44,
      }}
      pagination={{ pageSize: PAGE_SIZE, showSizeChanger: false, hideOnSinglePage: true }}
      className="[&_.ant-table-pagination]:px-4"
    />
  );
}
