import { Button, Table, Tooltip, type TableColumnsType } from "antd";
import { AccessRuler } from "@/components/access/AccessRuler";
import { TimeAgo } from "@/components/monitors/TimeAgo";
import { PersonCell } from "@/components/ui/PersonCell";
import { useHoveredPermission } from "@/hooks/useHoveredPermission";
import { useProjectOptions } from "@/hooks/useProject";
import { apiKeyStatus } from "@/lib/apiKeys";
import { formatDateTime } from "@/lib/format";
import { permissionTitle } from "@/lib/permissions";
import type { ApiKey } from "@/types/apiKey";
import { KeyExpiry } from "./KeyExpiry";
import { useRevokeKey } from "./useRevokeKey";

export function ApiKeysTable({ keys, now }: { keys: ApiKey[]; now: number }) {
  const revoke = useRevokeKey();
  const projects = useProjectOptions();
  const { hovered, hoverProps } = useHoveredPermission();

  const columns: TableColumnsType<ApiKey> = [
    {
      title: "Key",
      key: "name",
      render: (_, key) => (
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-medium text-ink">{key.name}</span>
          <span className="truncate font-mono text-xs text-muted">{key.prefix}…</span>
        </span>
      ),
    },
    {
      title: hovered ? <span className="text-ink">{permissionTitle(hovered)}</span> : "Access",
      key: "access",
      width: 288,
      render: (_, key, index) => (
        <AccessRuler permissions={new Set(key.permissions)} activeKey={hovered} delayMs={Math.min(index, 10) * 20} />
      ),
    },
    {
      title: "Projects",
      key: "projects",
      width: 136,
      ellipsis: true,
      render: (_, key) => (
        <span className={key.projects ? "text-ink" : "text-muted"}>
          {key.projects
            ? key.projects.map((slug) => projects.find((item) => item.value === slug)?.label ?? slug).join(", ")
            : "All projects"}
        </span>
      ),
    },
    {
      title: "Created by",
      key: "createdBy",
      width: 152,
      responsive: ["xl"],
      render: (_, key) => <PersonCell name={key.createdBy} isMuted />,
    },
    {
      title: "Last used",
      key: "lastUsed",
      width: 104,
      render: (_, key) =>
        key.lastUsedAt ? (
          <Tooltip title={`${formatDateTime(key.lastUsedAt)}, ${key.lastUsedIp}`}>
            <span className="font-mono text-xs text-muted">
              <TimeAgo timestamp={key.lastUsedAt} intervalMs={60_000} />
            </span>
          </Tooltip>
        ) : (
          <span className="text-xs text-muted">Never</span>
        ),
    },
    { title: "Expires", key: "expires", width: 128, render: (_, key) => <KeyExpiry apiKey={key} now={now} /> },
    {
      title: <span className="sr-only">Actions</span>,
      key: "actions",
      width: 96,
      render: (_, key) =>
        apiKeyStatus(key, now) === "active" && (
          <Button size="small" danger onClick={() => revoke(key)} className="row-actions">
            Revoke
          </Button>
        ),
    },
  ];

  return (
    <div {...hoverProps}>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={keys}
        tableLayout="fixed"
        scroll={{ x: 960 }}
        rowClassName="group"
        pagination={false}
      />
    </div>
  );
}
