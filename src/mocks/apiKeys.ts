import type { ApiKey } from "@/types/apiKey";
import { DAY_MS, HOUR_MS } from "@/lib/dates";

const now = Date.now();

const API_KEYS: ApiKey[] = [
  {
    id: "key_ci",
    name: "GitHub Actions deploy",
    prefix: "upt_live_3f9a",
    permissions: ["monitor:read", "monitor:update", "incident:read"],
    projects: null,
    createdBy: "Kabir Shah",
    createdAt: now - 120 * DAY_MS,
    lastUsedAt: now - 2 * HOUR_MS,
    lastUsedIp: "140.82.112.4",
    expiresAt: now + 245 * DAY_MS,
    revokedAt: null,
  },
  {
    id: "key_terraform",
    name: "Terraform provider",
    prefix: "upt_live_b21c",
    permissions: ["monitor:read", "monitor:create", "monitor:update", "monitor:delete", "alert:read", "alert:manage"],
    projects: null,
    createdBy: "Meera Iyer",
    createdAt: now - 64 * DAY_MS,
    lastUsedAt: now - 3 * DAY_MS,
    lastUsedIp: "34.120.18.77",
    expiresAt: null,
    revokedAt: null,
  },
  {
    id: "key_grafana",
    name: "Grafana dashboard sync",
    prefix: "upt_live_7d0e",
    permissions: ["monitor:read", "dashboard:read"],
    projects: ["shopnest"],
    createdBy: "Ananya Das",
    createdAt: now - 33 * DAY_MS,
    lastUsedAt: now - 9 * 60_000,
    lastUsedIp: "18.194.22.130",
    expiresAt: now + 12 * DAY_MS,
    revokedAt: null,
  },
  {
    id: "key_pager",
    name: "PagerDuty bridge",
    prefix: "upt_live_51e2",
    permissions: ["incident:read", "incident:create", "incident:update"],
    projects: ["bluepeak", "shopnest"],
    createdBy: "Dev Patel",
    createdAt: now - 190 * DAY_MS,
    lastUsedAt: now - 95 * DAY_MS,
    lastUsedIp: "52.4.19.201",
    expiresAt: now - 10 * DAY_MS,
    revokedAt: null,
  },
  {
    id: "key_old",
    name: "Legacy status script",
    prefix: "upt_live_0c4b",
    permissions: ["statuspage:read", "statuspage:edit"],
    projects: ["pixelcraft"],
    createdBy: "Arjun Rao",
    createdAt: now - 300 * DAY_MS,
    lastUsedAt: now - 160 * DAY_MS,
    lastUsedIp: "103.21.244.9",
    expiresAt: null,
    revokedAt: now - 150 * DAY_MS,
  },
];

export const API_KEYS_BY_ORG: Record<string, ApiKey[]> = { org_pixelcraft: API_KEYS };
