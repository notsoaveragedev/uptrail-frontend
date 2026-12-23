import { StatusIcon } from "@/components/monitors/StatusIcon";
import { TIMING_PHASES } from "@/lib/timing";
import type { TestResult } from "@/mocks/monitorTest";

export function TimingWaterfall({ result }: { result: TestResult }) {
  const total = Math.max(result.totalMs, 1);
  const rows = TIMING_PHASES.map((phase, index) => ({
    ...phase,
    ms: result.timings[phase.key],
    start: TIMING_PHASES.slice(0, index).reduce((sum, earlier) => sum + result.timings[earlier.key], 0),
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className={`flex items-center gap-2.5 text-lead font-semibold ${result.ok ? "text-up" : "text-down"}`}>
          <StatusIcon status={result.ok ? "up" : "down"} className="size-5 self-center" />
          {result.statusCode} {result.statusText}
        </p>
        <p className="font-mono text-lg font-medium">{result.totalMs.toLocaleString()} ms</p>
      </div>
      <dl key={result.ranAt} className="flex flex-col border-y border-line">
        {rows.map((row, index) => (
          <div
            key={row.key}
            className="grid grid-cols-[5.5rem_minmax(0,1fr)_4.5rem] items-center gap-3 border-t border-line py-2.5 first:border-t-0"
          >
            <dt className="text-muted">{row.label}</dt>
            <dd aria-hidden className="h-5">
              <span
                style={{
                  marginLeft: `${(row.start / total) * 100}%`,
                  width: `${(row.ms / total) * 100}%`,
                  animationDelay: `${index * 90}ms`,
                }}
                className={`trail-bar block h-full min-w-0.75 ${row.fill}`}
              />
            </dd>
            <dd className="text-right font-mono text-xs">{row.ms.toLocaleString()} ms</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
