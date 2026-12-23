import { LatencyValue } from "@/components/monitors/LatencyValue";
import { UptimeValue } from "@/components/monitors/UptimeValue";
import { StatCell } from "@/components/ui/StatCell";
import type { MonitorDetail } from "@/types/monitorDetail";

export function UptimeStats({ uptime, latency }: Pick<MonitorDetail, "uptime" | "latency">) {
  const uptimeStats = [
    { label: "Uptime 24h", value: uptime.day },
    { label: "Uptime 7d", value: uptime.week },
    { label: "Uptime 30d", value: uptime.month },
    { label: "Uptime 90d", value: uptime.quarter },
  ];
  const latencyStats = [
    { label: "Avg response", value: latency.avg },
    { label: "p95", value: latency.p95 },
    { label: "p99", value: latency.p99 },
  ];

  return (
    <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line xl:grid-cols-[minmax(0,4fr)_minmax(0,3fr)]">
      <dl className="grid grid-cols-2 gap-px sm:grid-cols-4">
        {uptimeStats.map((stat) => (
          <StatCell key={stat.label} label={stat.label}>
            <UptimeValue value={stat.value} />
          </StatCell>
        ))}
      </dl>
      <dl className="grid grid-cols-3 gap-px">
        {latencyStats.map((stat) => (
          <StatCell key={stat.label} label={stat.label}>
            {stat.value === null ? "—" : <LatencyValue ms={stat.value} />}
          </StatCell>
        ))}
      </dl>
    </div>
  );
}
