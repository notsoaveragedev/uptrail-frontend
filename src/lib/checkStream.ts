import { hashString } from "@/lib/hash";
import type { Monitor, MonitorStatus, RegionCode } from "@/types/monitor";

export const STREAM_WINDOW_MS = 60_000;

const TIMEOUT_MS = 10_000;
const FULL_HEIGHT_MS = 1500;
const MIN_TICK_HEIGHT = 0.14;
const HIT_DISTANCE_PX = 10;

export type StreamCheck = {
  monitorId: string;
  monitorName: string;
  region: RegionCode;
  at: number;
  status: MonitorStatus;
  latencyMs: number;
};

function spread(seed: number) {
  const value = Math.sin(seed) * 10_000;
  return value - Math.floor(value);
}

export function checksBetween(monitors: Monitor[], from: number, to: number): StreamCheck[] {
  const checks: StreamCheck[] = [];
  for (const monitor of monitors) {
    if (monitor.status === "paused") continue;
    const interval = monitor.intervalSec * 1000;
    for (const { code, status } of monitor.regions) {
      const seed = hashString(monitor.id + code);
      const phase = seed % interval;
      for (let run = Math.ceil((from - phase) / interval); run * interval + phase <= to; run++) {
        const latency = (monitor.latencyMs ?? 200) * (0.8 + 0.4 * spread(seed + run));
        checks.push({
          monitorId: monitor.id,
          monitorName: monitor.name,
          region: code,
          at: run * interval + phase,
          status,
          latencyMs: status === "down" ? TIMEOUT_MS : Math.round(latency),
        });
      }
    }
  }
  return checks;
}

export function streamX(at: number, now: number, width: number) {
  return width * (1 - (now - at) / STREAM_WINDOW_MS);
}

export function tickHeight(latencyMs: number) {
  return Math.max(MIN_TICK_HEIGHT, Math.min(1, Math.sqrt(latencyMs / FULL_HEIGHT_MS)));
}

export function findCheckAt(checks: StreamCheck[], x: number, now: number, width: number) {
  let nearest: StreamCheck | null = null;
  let distance = HIT_DISTANCE_PX;
  for (const check of checks) {
    const gap = Math.abs(streamX(check.at, now, width) - x);
    if (gap <= distance) {
      nearest = check;
      distance = gap;
    }
  }
  return nearest;
}

export function countByRegion(checks: StreamCheck[], region: RegionCode) {
  const inRegion = checks.filter((check) => check.region === region);
  return { total: inRegion.length, failed: inRegion.filter((check) => check.status === "down").length };
}
