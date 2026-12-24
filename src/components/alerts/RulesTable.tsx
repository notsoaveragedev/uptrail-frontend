import { Table, type TableColumnsType } from "antd";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useNow } from "@/hooks/useNow";
import { firingCounts, lastDays, openEventFor } from "@/lib/alertStats";
import { startOfDay } from "@/lib/dates";
import { isRowControl } from "@/lib/dom";
import { formatDay, plural } from "@/lib/format";
import { usePermission } from "@/hooks/usePermission";
import { paths } from "@/lib/paths";
import type { AlertChannel, AlertEvent, AlertRule } from "@/types/alerts";
import { FiringStrip } from "./FiringStrip";
import { RuleActivity } from "./RuleActivity";
import { RuleEnabledSwitch } from "./RuleEnabledSwitch";
import { RuleRoute } from "./RuleRoute";
import { RuleStateLabel } from "./RuleStateLabel";
import { RuleTitle } from "./RuleTitle";

type RulesTableProps = {
  rules: AlertRule[];
  events: AlertEvent[];
  channels: AlertChannel[];
  selectedIds: string[];
  onSelect: (ids: string[]) => void;
};

export function RulesTable({ rules, events, channels, selectedIds, onSelect }: RulesTableProps) {
  const navigate = useNavigate();
  const canEdit = usePermission("alert:manage").allowed;
  const { orgSlug = "" } = useParams();
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const days = lastDays(useNow(60_000));

  const columns: TableColumnsType<AlertRule> = [
    {
      title: "State",
      key: "state",
      width: 92,
      render: (_, rule) => <RuleStateLabel state={rule.state} />,
    },
    {
      title: "Rule",
      key: "rule",
      render: (_, rule) => <RuleTitle rule={rule} />,
    },
    {
      title: <DayReadout day={hoveredDay} rules={rules} events={events} />,
      key: "days",
      width: 324,
      render: (_, rule) => {
        const counts = firingCounts(
          events.filter((event) => event.ruleId === rule.id),
          days,
        );
        return (
          <span className="flex items-center gap-3">
            <span className="min-w-0 flex-1">
              <FiringStrip
                days={days}
                counts={counts}
                severity={rule.severity}
                hoveredDay={hoveredDay}
                onHoverDay={setHoveredDay}
              />
            </span>
            <span className="w-6 text-right text-ink tabular-nums">
              {counts.reduce((sum, count) => sum + count, 0)}
            </span>
          </span>
        );
      },
    },
    {
      title: "Hold, then notify",
      key: "route",
      width: 268,
      render: (_, rule) => (
        <span className="flex flex-col gap-1">
          <RuleRoute rule={rule} channels={channels} />
          <RuleActivity rule={rule} openEvent={openEventFor(events, rule.id)} channels={channels} />
        </span>
      ),
    },
    {
      title: "Enabled",
      key: "enabled",
      width: 84,
      align: "right",
      render: (_, rule) => <RuleEnabledSwitch rule={rule} />,
    },
  ];

  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={rules}
      tableLayout="fixed"
      scroll={{ x: 1060 }}
      rowClassName={(rule) =>
        `group ${canEdit ? "cursor-pointer" : ""} ${rule.enabled ? "" : "text-muted [&_td]:opacity-70"}`
      }
      onRow={(rule) => ({
        onClick: (event) => {
          if (canEdit && !isRowControl(event.target)) navigate(paths.alertRule(orgSlug, rule.id));
        },
      })}
      rowSelection={{
        selectedRowKeys: selectedIds,
        onChange: (keys) => onSelect(keys as string[]),
        getCheckboxProps: (rule) => ({ "aria-label": `Select ${rule.name}` }),
        columnWidth: 44,
      }}
      pagination={false}
    />
  );
}

type DayReadoutProps = { day: number | null; rules: AlertRule[]; events: AlertEvent[] };

function DayReadout({ day, rules, events }: DayReadoutProps) {
  if (day === null) return "Fired, last 30 days";
  const shownIds = new Set(rules.map((rule) => rule.id));
  const fired = events.filter((event) => shownIds.has(event.ruleId) && startOfDay(event.firedAt) === day);
  const ruleCount = new Set(fired.map((event) => event.ruleId)).size;
  return (
    <span className="text-ink">
      {formatDay(day)}:{" "}
      {fired.length === 0 ? "no alerts" : `${plural(fired.length, "alert")}, ${plural(ruleCount, "rule")}`}
    </span>
  );
}
