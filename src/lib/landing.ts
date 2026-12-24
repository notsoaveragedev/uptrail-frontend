import type { MonitorStatus, RegionCode } from "@/types/monitor";
import type { TestResult } from "@/mocks/monitorTest";
import { incidentStore } from "@/mocks/incidentStore";
import { monitorStore } from "@/mocks/monitorStore";
import { MONITORS } from "@/mocks/monitors";
import { statusPageStore } from "@/mocks/statusPageStore";
import { buildStatusSnapshot } from "@/mocks/statusSnapshot";
import { STATUS_PAGES } from "@/mocks/statusPages";
import { PLAN_NAMES, planHighlights, PRO_PRICE_CENTS } from "./plans";
import { statusTrail } from "./status";

export const NAV_LINKS = [
  { href: "#alerts", label: "Alerts" },
  { href: "#gateway", label: "LLM gateway" },
  { href: "#product", label: "Diagnostics" },
  { href: "#status-pages", label: "Status pages" },
  { href: "#developers", label: "Developers" },
  { href: "#pricing", label: "Pricing" },
];

export const DEMO_EXAMPLES = ["https://shopnest.in", "https://api.pixelcraft.io/fail", "https://bluepeak.dev/timeout"];

export const DEMO_INPUT_ID = "demo-url";

const PRIVATE_HOST = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.0\.0\.0|\[)/;

export function withScheme(value: string) {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

export function isPublicUrl(value: string) {
  try {
    return !PRIVATE_HOST.test(new URL(value).hostname);
  } catch {
    return false;
  }
}

export const DEMO_PLACEHOLDER_RESULT: TestResult = {
  ok: true,
  statusCode: 200,
  statusText: "OK",
  totalMs: 182,
  timings: { dns: 12, connect: 24, tls: 38, ttfb: 96, download: 12 },
  body: "",
  sizeBytes: 0,
  sslDaysLeft: null,
  region: "BOM",
  ranAt: Date.now(),
};

const LIVE_TRAIL_LENGTH = 24;

export const CHART_MONITOR = MONITORS[0];

export const REGION_CHECKS: { code: RegionCode; city: string; latency: string; checks: MonitorStatus[] }[] = [
  { code: "BOM", city: "Mumbai", latency: "118 ms", checks: statusTrail(LIVE_TRAIL_LENGTH, "up") },
  { code: "FRA", city: "Frankfurt", latency: "204 ms", checks: statusTrail(LIVE_TRAIL_LENGTH, "up", { 17: "down" }) },
  { code: "IAD", city: "Virginia", latency: "241 ms", checks: statusTrail(LIVE_TRAIL_LENGTH, "up") },
];

export const ERROR_BUDGET = { used: "12m 06s", total: "43m 12s", remaining: 72, slo: "99.9%" };

export const ROLES = ["Owner", "Admin", "Editor", "Viewer"] as const;

export type LandingRole = (typeof ROLES)[number];

export const ROLE_MATRIX: { permission: string; denied: string; grants: Record<LandingRole, boolean> }[] = [
  {
    permission: "View monitors and incidents",
    denied: "",
    grants: { Owner: true, Admin: true, Editor: true, Viewer: true },
  },
  {
    permission: "Acknowledge alerts",
    denied: "Viewers can't acknowledge alerts",
    grants: { Owner: true, Admin: true, Editor: true, Viewer: false },
  },
  {
    permission: "Edit monitors and alert rules",
    denied: "Viewers can't edit monitors",
    grants: { Owner: true, Admin: true, Editor: true, Viewer: false },
  },
  {
    permission: "Invite and manage members",
    denied: "Only Owners and Admins manage members",
    grants: { Owner: true, Admin: true, Editor: false, Viewer: false },
  },
  {
    permission: "Delete the organization",
    denied: "Only the Owner can delete the organization",
    grants: { Owner: true, Admin: false, Editor: false, Viewer: false },
  },
];

export const AUDIT_LINES = [
  { time: "14:09", actor: "priya@shopnest.in", action: "monitor.update", detail: "interval 60s → 30s" },
  { time: "13:55", actor: "arjun@shopnest.in", action: "role.assign", detail: "rohan → Editor" },
  { time: "13:41", actor: "meera@shopnest.in", action: "api_key.create", detail: "ci-deploy, monitors:write" },
];

export const STATUS_EXAMPLES = STATUS_PAGES.map((page) => page.slug);

export const SHOWCASE_SLUG = "shopnest";

const API_ORIGIN = "https://api.uptrail.dev";

export const PUBLIC_ORIGIN = "https://uptrail.dev";

export const CURL_SAMPLE = `curl -X POST ${API_ORIGIN}/v1/monitors \\
  -H "Authorization: Bearer $UPTRAIL_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Checkout API",
    "url": "https://api.shopnest.in/health",
    "interval": 30,
    "regions": ["BOM", "FRA", "IAD"]
  }'`;

export const WEBHOOK_SAMPLE = JSON.stringify(
  {
    event: "incident.opened",
    incident: { id: "inc_142", title: "Checkout API is down", severity: "sev1", status: "investigating" },
    monitor: { name: "Checkout API", url: "https://api.shopnest.in/health" },
    regions: ["BOM", "FRA"],
    opened_at: "2026-10-06T14:02:09Z",
  },
  null,
  2,
);

export const DEVELOPER_POINTS = [
  { code: "POST /v1/monitors", text: "Create and update monitors from CI." },
  { code: "incident.opened", text: "Webhooks signed with your channel secret." },
  { code: "badge.svg", text: "Live status in any README." },
];

export const PLANS = [
  {
    name: PLAN_NAMES.free,
    price: "$0",
    period: "",
    summary: "For side projects and small teams.",
    limits: planHighlights("free"),
    cta: "signup",
  },
  {
    name: PLAN_NAMES.pro,
    price: `$${PRO_PRICE_CENTS.monthly / 100}`,
    period: "per month, per organization",
    summary: "For teams that go on call.",
    limits: planHighlights("pro"),
    cta: "pro",
  },
] as const;

export const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Try a check", href: "#try" },
      { label: "Alerts", href: "#alerts" },
      { label: "LLM gateway", href: "#gateway" },
      { label: "Status pages", href: "#status-pages" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "REST API", href: "#developers" },
      { label: "Webhooks", href: "#developers" },
      { label: "Status badge", href: "#developers" },
    ],
  },
];

export function showcaseSnapshot() {
  const page = statusPageStore.list().find((item) => item.slug === SHOWCASE_SLUG);
  return page ? buildStatusSnapshot(page, monitorStore.list(), incidentStore.list()) : null;
}
