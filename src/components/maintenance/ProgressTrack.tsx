import { lanePercent } from "@/lib/incidentLane";

type ProgressTrackProps = { start: number; end: number; now: number; className?: string };

export function ProgressTrack({ start, end, now, className = "" }: ProgressTrackProps) {
  const elapsed = `${lanePercent(now, { start, end })}%`;

  return (
    <div aria-hidden className={`relative h-2 bg-maintenance-soft ${className}`}>
      <span className="absolute inset-y-0 left-0 bg-maintenance" style={{ width: elapsed }} />
      <span className="absolute -inset-y-1 w-px bg-ink" style={{ left: elapsed }} />
    </div>
  );
}
