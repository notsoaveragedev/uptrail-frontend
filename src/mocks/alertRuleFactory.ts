import { alertRuleFor, type MonitorFormValues } from "@/lib/monitorForm";
import type { AlertRule, Severity } from "@/types/alerts";
import type { Monitor, MonitorType } from "@/types/monitor";

const RULE_KINDS: Partial<Record<MonitorType, { suffix: string; severity: Severity }>> = {
  ssl: { suffix: "certificate expiring", severity: "minor" },
  response_time: { suffix: "is slow", severity: "major" },
};

export function monitorRuleId(monitorId: string) {
  return `rule_${monitorId}`;
}

export function monitorRule(monitor: Monitor, values: MonitorFormValues, existing: AlertRule | null): AlertRule {
  const { suffix, severity } = RULE_KINDS[values.type] ?? { suffix: "is down", severity: "critical" };
  const [expression, delay = "0m"] = alertRuleFor(values).split(" for ");

  return {
    escalation: [],
    enabled: true,
    state: "ok",
    lastFiredAt: null,
    autoIncident: true,
    ...existing,
    id: monitorRuleId(monitor.id),
    name: `${monitor.name} ${suffix}`,
    project: monitor.project,
    monitorIds: [monitor.id],
    expression,
    forSeconds: parseInt(delay) * 60,
    severity,
    channelIds: values.channels.map((channel) => `ch_${channel}`),
    updatedAt: Date.now(),
  };
}
