import { TIMING_PHASES } from "@/lib/timing";
import type { TestResult } from "@/mocks/monitorTest";

export function RegionResults({ results }: { results: TestResult[] }) {
  const slowest = Math.max(...results.map((result) => result.totalMs));

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {results.map((result, index) => (
          <li key={result.region} className="grid grid-cols-[2rem_minmax(0,1fr)_4rem] items-center gap-3 text-xs">
            <span className="font-mono text-ink">{result.region}</span>
            <span
              aria-hidden
              className="phase-bar flex h-2.5 gap-px"
              style={{ width: `${(result.totalMs / slowest) * 100}%`, animationDelay: `${index * 60}ms` }}
            >
              {TIMING_PHASES.filter((phase) => result.timings[phase.key] > 0).map((phase) => (
                <span
                  key={phase.key}
                  style={{ flexGrow: result.timings[phase.key] }}
                  className={`basis-0 rounded-xs ${phase.fill}`}
                />
              ))}
            </span>
            <span className="text-right font-mono text-ink">{result.totalMs.toLocaleString()} ms</span>
          </li>
        ))}
      </ul>
      <ul aria-label="Timing colors" className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
        {TIMING_PHASES.map((phase) => (
          <li key={phase.key} className="flex items-center gap-1.5">
            <span aria-hidden className={`size-2 rounded-xs ${phase.fill}`} />
            {phase.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
