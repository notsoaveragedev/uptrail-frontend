import { DAY_MS, HOUR_MS, MINUTE_MS } from "@/lib/dates";
import type { AlertChannel, AlertDelivery, AlertEvent, AlertRule } from "@/types/alerts";
import { INCIDENTS } from "./incidents";
import { seeded } from "./random";

const now = Date.now();

export const ALERT_CHANNELS: AlertChannel[] = [
  {
    id: "ch_email",
    type: "email",
    name: "On-call team",
    target: "oncall@pixelcraft.io",
    verified: true,
    lastTestAt: now - 3 * DAY_MS,
  },
  {
    id: "ch_slack",
    type: "slack",
    name: "#oncall",
    target: "https://hooks.slack.com/services/T024/B07/xyz",
    verified: true,
    lastTestAt: now - DAY_MS,
  },
  {
    id: "ch_discord",
    type: "discord",
    name: "Status room",
    target: "https://discord.com/api/webhooks/1182/abc",
    verified: false,
    lastTestAt: null,
  },
  {
    id: "ch_webhook",
    type: "webhook",
    name: "PagerDuty bridge",
    target: "https://events.pagerduty.com/integration/e93/enqueue",
    verified: true,
    lastTestAt: now - 9 * DAY_MS,
  },
];

const RULES: Omit<AlertRule, "lastFiredAt">[] = [
  {
    id: "rule_down_regions",
    name: "Down in 2+ regions",
    project: "shopnest",
    monitorIds: ["mon_checkout", "mon_payments"],
    expression: 'status == "down" and region_count >= 2',
    forSeconds: 120,
    severity: "critical",
    channelIds: ["ch_slack", "ch_webhook"],
    escalation: [{ afterMinutes: 10, channelIds: ["ch_email"] }],
    autoIncident: true,
    enabled: true,
    state: "firing",
    updatedAt: now - 12 * DAY_MS,
  },
  {
    id: "rule_p95_latency",
    name: "Slow p95 latency",
    project: "pixelcraft",
    monitorIds: ["mon_search", "mon_public_api"],
    expression: "p95(latency) > 800",
    forSeconds: 300,
    severity: "major",
    channelIds: ["ch_slack"],
    escalation: [],
    autoIncident: false,
    enabled: true,
    state: "firing",
    updatedAt: now - 20 * DAY_MS,
  },
  {
    id: "rule_ssl_expiry",
    name: "SSL certificate expiring",
    project: "pixelcraft",
    monitorIds: null,
    expression: "ssl_days_remaining < 14",
    forSeconds: 3600,
    severity: "minor",
    channelIds: ["ch_email"],
    escalation: [],
    autoIncident: false,
    enabled: true,
    state: "pending",
    updatedAt: now - 40 * DAY_MS,
  },
  {
    id: "rule_keyword",
    name: "Booking CTA missing",
    project: "bluepeak",
    monitorIds: ["mon_marketing"],
    expression: 'status == "down" and error_rate > 5',
    forSeconds: 180,
    severity: "major",
    channelIds: ["ch_email", "ch_discord"],
    escalation: [],
    autoIncident: false,
    enabled: true,
    state: "ok",
    updatedAt: now - 7 * DAY_MS,
  },
  {
    id: "rule_eu_latency",
    name: "EU latency regression",
    project: "shopnest",
    monitorIds: null,
    expression: 'p99(latency) > 1500 and region == "FRA" or error_rate > 2',
    forSeconds: 600,
    severity: "major",
    channelIds: ["ch_slack"],
    escalation: [{ afterMinutes: 15, channelIds: ["ch_webhook"] }],
    autoIncident: true,
    enabled: false,
    state: "ok",
    updatedAt: now - 3 * DAY_MS,
  },
  {
    id: "rule_error_rate",
    name: "Error rate spike",
    project: "pixelcraft",
    monitorIds: null,
    expression: "error_rate > 1 and status_code >= 500",
    forSeconds: 120,
    severity: "critical",
    channelIds: ["ch_slack", "ch_email"],
    escalation: [{ afterMinutes: 5, channelIds: ["ch_webhook"] }],
    autoIncident: true,
    enabled: true,
    state: "ok",
    updatedAt: now - 30 * DAY_MS,
  },
];

const EVENT_MONITORS: Record<string, string[]> = {
  rule_down_regions: ["mon_checkout", "mon_payments"],
  rule_p95_latency: ["mon_search", "mon_public_api"],
  rule_ssl_expiry: ["mon_cdn"],
  rule_keyword: ["mon_marketing"],
  rule_eu_latency: ["mon_checkout", "mon_auth"],
  rule_error_rate: ["mon_public_api", "mon_auth"],
};

const ACKNOWLEDGERS = ["Meera Iyer", "Arjun Rao", "Priya Nair"];

const LIVE_DOWN_AT = now - 260_000;
const DISABLED_FOR_MS = 4 * DAY_MS;

type Response = { firedAt: number; acknowledgedAt: number | null; resolvedAt: number };

function buildDeliveries(rule: (typeof RULES)[number], response: Response, random: () => number): AlertDelivery[] {
  const { firedAt, acknowledgedAt, resolvedAt } = response;
  const handledAt = acknowledgedAt ?? resolvedAt;
  const steps = [{ afterMinutes: 0, channelIds: rule.channelIds }, ...rule.escalation];

  return steps.flatMap(({ afterMinutes, channelIds }, escalationStep) => {
    const at = firedAt + afterMinutes * MINUTE_MS + 2_000;
    if (escalationStep > 0 && at > handledAt) return [];
    return channelIds.map((channelId) => {
      const ok = channelId !== "ch_discord" || random() > 0.5;
      return { channelId, at, ok, error: ok ? null : "Webhook returned 404", escalationStep };
    });
  });
}

const INCIDENT_RULES = ["rule_down_regions", "rule_error_rate"];

function incidentEvents(): AlertEvent[] {
  return INCIDENTS.flatMap((incident) => {
    const monitorId = incident.monitorIds[0];
    const rule = RULES.find(
      (item) =>
        INCIDENT_RULES.includes(item.id) &&
        item.project === incident.project &&
        (item.monitorIds?.includes(monitorId) ?? true),
    );
    const { acknowledgedAt, acknowledgedBy, resolvedAt, startedAt } = incident;
    const isRecent = startedAt > now - 30 * DAY_MS;
    if (!rule || !isRecent || incident.source === "manual" || resolvedAt === null) return [];

    const firedAt = startedAt + rule.forSeconds * 1000;
    return {
      id: `evt_${incident.id}`,
      ruleId: rule.id,
      monitorId,
      status: "resolved" as const,
      valueSnapshot: { regions_down: 2, error_rate: 16.67 },
      deliveries: buildDeliveries(rule, { firedAt, acknowledgedAt, resolvedAt }, () => 1),
      acknowledgedBy,
      acknowledgedAt,
      incidentId: incident.id,
      firedAt,
      resolvedAt,
    };
  });
}

function buildEvents(): AlertEvent[] {
  const random = seeded(7);
  const events: AlertEvent[] = [];

  for (let index = 0; index < 90; index++) {
    const rule = RULES[Math.floor(random() * RULES.length)];
    const monitors = EVENT_MONITORS[rule.id];
    const minAge = rule.enabled ? HOUR_MS : DISABLED_FOR_MS;
    const firedAt = Math.round(now - minAge - random() * (30 * DAY_MS - minAge));
    const resolvedAt = firedAt + Math.round((3 + random() * 55) * MINUTE_MS);
    const respondedAt = firedAt + Math.round((0.5 + random() ** 2 * 30) * MINUTE_MS);
    const isAcknowledged = random() > 0.2 && respondedAt < resolvedAt;
    const acknowledgedAt = isAcknowledged ? respondedAt : null;
    events.push({
      id: `evt_${index.toString(36).padStart(3, "0")}`,
      ruleId: rule.id,
      monitorId: monitors[Math.floor(random() * monitors.length)],
      status: "resolved",
      valueSnapshot: { latency_p95: Math.round(600 + random() * 1400), error_rate: Number((random() * 8).toFixed(2)) },
      deliveries: buildDeliveries(rule, { firedAt, acknowledgedAt, resolvedAt }, random),
      acknowledgedBy: isAcknowledged ? ACKNOWLEDGERS[Math.floor(random() * ACKNOWLEDGERS.length)] : null,
      acknowledgedAt,
      incidentId: null,
      firedAt,
      resolvedAt,
    });
  }

  const firing: AlertEvent[] = [
    {
      id: "evt_live_down",
      ruleId: "rule_down_regions",
      monitorId: "mon_checkout",
      status: "firing",
      valueSnapshot: { regions_down: 2, latency_p95: 10_000 },
      deliveries: [
        { channelId: "ch_slack", at: LIVE_DOWN_AT, ok: true, error: null, escalationStep: 0 },
        { channelId: "ch_webhook", at: LIVE_DOWN_AT, ok: true, error: null, escalationStep: 0 },
      ],
      acknowledgedBy: null,
      acknowledgedAt: null,
      incidentId: "INC-42",
      firedAt: LIVE_DOWN_AT,
      resolvedAt: null,
    },
    {
      id: "evt_live_latency",
      ruleId: "rule_p95_latency",
      monitorId: "mon_search",
      status: "firing",
      valueSnapshot: { latency_p95: 1240 },
      deliveries: [{ channelId: "ch_slack", at: now - 12 * MINUTE_MS, ok: true, error: null, escalationStep: 0 }],
      acknowledgedBy: "Meera Iyer",
      acknowledgedAt: now - 10 * MINUTE_MS,
      incidentId: null,
      firedAt: now - 12 * MINUTE_MS,
      resolvedAt: null,
    },
  ];

  return [...firing, ...[...events, ...incidentEvents()].sort((a, b) => b.firedAt - a.firedAt)];
}

export const ALERT_EVENTS = buildEvents();

export const ALERT_RULES: AlertRule[] = RULES.map((rule) => ({
  ...rule,
  lastFiredAt: ALERT_EVENTS.find((event) => event.ruleId === rule.id)?.firedAt ?? null,
}));
