import { Tooltip } from "antd";
import { Card } from "@/components/ui/Card";
import { averagePhases, hourTotal } from "@/lib/monitorDetail";
import { TIMING_PHASES } from "@/lib/timing";
import type { TimingHour } from "@/types/monitorDetail";

const STACKED_PHASES = [...TIMING_PHASES].reverse();

export function TimingBreakdownCard({ timing }: { timing: TimingHour[] }) {
  const phases = averagePhases(timing);
  const total = phases.reduce((sum, phase) => sum + phase.ms, 0);

  return (
    <Card
      title="Where the time goes"
      extra={
        <span className="text-xs text-muted">
          <span className="font-mono text-ink">{total}</span> ms on average
        </span>
      }
      className="h-full overflow-hidden"
    >
      <ul className="flex flex-1 flex-col divide-y divide-line border-y border-line">
        {phases.map((phase) => (
          <li
            key={phase.key}
            className="grid min-h-9 flex-1 grid-cols-[4.5rem_minmax(0,1fr)_3.5rem] items-center gap-3 px-4"
          >
            <span className="text-muted">{phase.label}</span>
            <span aria-hidden className="relative h-2.5">
              <span
                className={`absolute inset-y-0 min-w-0.5 rounded-xs ${phase.fill}`}
                style={{ left: `${(phase.start / total) * 100}%`, width: `${(phase.ms / total) * 100}%` }}
              />
            </span>
            <span className="text-right font-mono">
              {phase.ms}
              <span className="ml-0.5 text-xs text-subtle">ms</span>
            </span>
          </li>
        ))}
      </ul>
      <HourlyTiming timing={timing} />
    </Card>
  );
}

function HourlyTiming({ timing }: { timing: TimingHour[] }) {
  const max = Math.max(...timing.map(hourTotal));

  return (
    <div className="px-4 pt-4 pb-3">
      <div className="flex h-20 items-end gap-1">
        {timing.map((hour) => (
          <Tooltip key={hour.hour} title={`${hour.hour}, ${hourTotal(hour)} ms`}>
            <div
              role="img"
              aria-label={`${hour.hour}: ${hourTotal(hour)} ms`}
              className="flex flex-1 flex-col gap-px transition-opacity hover:opacity-70"
              style={{ height: `${(hourTotal(hour) / max) * 100}%` }}
            >
              {STACKED_PHASES.map((phase) => (
                <span
                  key={phase.key}
                  className={`first:rounded-t-xs ${phase.fill}`}
                  style={{ flexGrow: hour.phases[phase.key] }}
                />
              ))}
            </div>
          </Tooltip>
        ))}
      </div>
      <p className="mt-2 flex justify-between text-xs text-subtle">
        <span>{timing[0].hour}</span>
        <span>Average per hour</span>
        <span>{timing[timing.length - 1].hour}</span>
      </p>
    </div>
  );
}
