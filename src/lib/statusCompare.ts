import { incidentStore } from "@/mocks/incidentStore";
import type { MonitorStatus, RegionCode } from "@/types/monitor";
import { MINUTE_MS } from "./dates";

export const INCIDENT_ID = "INC-42";

export const REGION_ROWS: { code: RegionCode; city: string; status: MonitorStatus; result: string }[] = [
  { code: "BOM", city: "Mumbai", status: "down", result: "Timeout after 10 s" },
  { code: "FRA", city: "Frankfurt", status: "down", result: "Timeout after 10 s" },
  { code: "IAD", city: "Virginia", status: "up", result: "200 in 214 ms" },
];

export type TeamNote = { afterMs: number; tone: "down" | "info"; text: string };

export const TEAM_NOTES: TeamNote[] = [
  { afterMs: 0, tone: "down", text: "Checkout API timed out from BOM and FRA" },
  { afterMs: 30_000, tone: "down", text: "Rule met, incident opened" },
  { afterMs: 31_000, tone: "info", text: "Email sent to on-call" },
  { afterMs: 1.2 * MINUTE_MS, tone: "info", text: "Arjun posted a public update" },
  { afterMs: 2.4 * MINUTE_MS, tone: "info", text: "Private note: gateway pool is at 100/100 connections" },
  { afterMs: 3 * MINUTE_MS, tone: "info", text: "Arjun started failover to the second provider" },
];

export function showcaseIncident() {
  return incidentStore.list().find((incident) => incident.id === INCIDENT_ID) ?? null;
}

const MIN_SPLIT = 14;

export function clampSplit(value: number) {
  return Math.min(100 - MIN_SPLIT, Math.max(MIN_SPLIT, value));
}
