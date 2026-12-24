import { scaleTicks } from "@/lib/incidentPhases";
import { formatSpanShort } from "@/lib/incidents";

export function ResponseScale({ scaleMs, readout }: { scaleMs: number; readout: string | null }) {
  if (readout) return <span className="block truncate font-normal text-ink first-letter:uppercase">{readout}</span>;

  const ticks = scaleTicks(scaleMs);
  return (
    <span aria-label="Response time since start" className="relative block h-5 font-mono text-xs leading-5 font-normal">
      {ticks.map((tick, index) => (
        <span
          key={tick}
          className={`absolute whitespace-nowrap ${index === 0 ? "" : index === ticks.length - 1 && tick === scaleMs ? "-translate-x-full" : "-translate-x-1/2"}`}
          style={{ left: `${(tick / scaleMs) * 100}%` }}
        >
          {tick === 0 ? "Start" : formatSpanShort(tick)}
        </span>
      ))}
    </span>
  );
}
