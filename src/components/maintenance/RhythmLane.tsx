import { lanePercent, type TimeWindow } from "@/lib/incidentLane";
import { laneDays, type LaneRun } from "@/lib/maintenanceLane";

type RhythmLaneProps = {
  lane: TimeWindow;
  runs: LaneRun[];
  label: string;
  fill?: string;
  delayMs?: number;
  className?: string;
};

export function RhythmLane({
  lane,
  runs,
  label,
  fill = "bg-maintenance",
  delayMs = 0,
  className = "h-full",
}: RhythmLaneProps) {
  return (
    <div role="img" aria-label={label} className={`relative w-full overflow-hidden border-r border-line ${className}`}>
      {laneDays(lane).map((day) => (
        <span key={day} className="absolute inset-y-0 w-px bg-line" style={{ left: `${lanePercent(day, lane)}%` }} />
      ))}
      <div className="phase-bar absolute inset-0" style={{ animationDelay: `${delayMs}ms` }}>
        {runs.map(({ start, end, isClash }) => (
          <span
            key={start}
            className={`absolute top-1/2 h-3 min-w-1 -translate-y-1/2 rounded-xs ${isClash ? "bg-degraded" : fill}`}
            style={{
              left: `${lanePercent(start, lane)}%`,
              width: `${lanePercent(end, lane) - lanePercent(start, lane)}%`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
