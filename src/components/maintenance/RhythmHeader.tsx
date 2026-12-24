import { lanePercent, type TimeWindow } from "@/lib/incidentLane";
import { laneDayLabels } from "@/lib/maintenanceLane";

type RhythmHeaderProps = { lane: TimeWindow; now: number; readout?: string | null };

export function RhythmHeader({ lane, now, readout }: RhythmHeaderProps) {
  if (readout) return <span className="block h-5 truncate font-normal text-ink">{readout}</span>;

  return (
    <span
      aria-label="Days"
      className="relative block h-5 overflow-hidden font-mono text-xs leading-5 font-normal text-muted"
    >
      {laneDayLabels(lane, now).map(({ day, label }) => (
        <span key={day} className="absolute whitespace-nowrap" style={{ left: `${lanePercent(day, lane)}%` }}>
          {label}
        </span>
      ))}
    </span>
  );
}
