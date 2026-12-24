import { lanePercent, type TimeWindow } from "@/lib/incidentLane";
import { PHASE_FILL, type PhaseSegment } from "@/lib/incidentPhases";

type PhaseBarProps = {
  segments: PhaseSegment[];
  resolvedAt: number | null;
  window: TimeWindow;
  label: string;
  fills?: Record<PhaseSegment["phase"], string>;
  delayMs?: number;
  className?: string;
};

export function PhaseBar({
  segments,
  resolvedAt,
  window,
  label,
  fills = PHASE_FILL,
  delayMs = 0,
  className = "h-2",
}: PhaseBarProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`phase-bar relative ${className}`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      {segments.map(({ phase, start, end }) => (
        <span
          key={start}
          className={`absolute inset-y-0 border-r border-card ${fills[phase]}`}
          style={{
            left: `${lanePercent(start, window)}%`,
            width: `${lanePercent(end, window) - lanePercent(start, window)}%`,
          }}
        />
      ))}
      {resolvedAt && (
        <span
          className="absolute -inset-y-0.5 w-0.5 rounded-xs bg-up"
          style={{ left: `${lanePercent(resolvedAt, window)}%` }}
        />
      )}
    </div>
  );
}
