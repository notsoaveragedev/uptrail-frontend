import { newId } from "@/lib/ids";
import { resultStatus } from "@/lib/checkAssertions";
import { configFromMonitor, type MonitorFormValues } from "@/lib/monitorForm";
import type { Monitor } from "@/types/monitor";
import { runFakeTest } from "./monitorTest";

const savedConfigs = new Map<string, MonitorFormValues>();

export function saveMonitorConfig(monitorId: string, values: MonitorFormValues) {
  savedConfigs.set(monitorId, values);
}

export function monitorConfig(monitor: Monitor): MonitorFormValues {
  const live = configFromMonitor(monitor);
  const saved = savedConfigs.get(monitor.id);
  return saved ? { ...saved, project: live.project, tags: live.tags } : live;
}

export function updatedMonitor(monitor: Monitor, values: MonitorFormValues): Monitor {
  return {
    ...monitor,
    name: values.name.trim(),
    url: values.url.trim(),
    type: values.type,
    method: values.method,
    intervalSec: values.intervalSec,
    project: values.project,
    tags: values.tags,
    regions: values.regions.map(
      (code) => monitor.regions.find((region) => region.code === code) ?? { code, status: monitor.status },
    ),
  };
}

export function createdMonitor(values: MonitorFormValues): Monitor {
  const now = Date.now();
  const firstCheck = runFakeTest({
    url: values.url.trim(),
    method: values.method,
    timeoutMs: Number(values.timeoutMs),
    region: values.regions[0] ?? "BOM",
    type: values.type,
  });
  const status = resultStatus(values, firstCheck);
  const isPassing = status !== "down";
  const base: Monitor = {
    id: newId("mon"),
    name: "",
    url: "",
    type: values.type,
    method: values.method,
    intervalSec: values.intervalSec,
    project: values.project,
    tags: [],
    status,
    statusSince: now,
    latencyMs: isPassing ? firstCheck.totalMs : null,
    uptime24h: isPassing ? 100 : 0,
    uptime30d: isPassing ? 100 : 0,
    regions: [],
    checks: [status],
    latencyHistory: [firstCheck.totalMs, firstCheck.totalMs],
    lastCheckedAt: now,
  };
  saveMonitorConfig(base.id, values);
  return { ...updatedMonitor(base, values), status };
}
