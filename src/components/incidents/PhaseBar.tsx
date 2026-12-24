import { lanePercent, type TimeWindow } from "@/lib/incidentLane";
import { incidentPhases, PHASE_FILL } from "@/lib/incidentPhases";
import type { Incident } from "@/types/incident";

type PhaseBarProps = {
  incident: Incident;
  window: TimeWindow;
  now: number;
  label: string;
  delayMs?: number;
  className?: string;
};

export function PhaseBar({ incident, window, now, label, delayMs = 0, className = "h-2" }: PhaseBarProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`phase-bar relative ${className}`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      {incidentPhases(incident, now).map(({ phase, start, end }) => (
        <span
          key={start}
          className={`absolute inset-y-0 border-r border-card ${PHASE_FILL[phase]}`}
          style={{
            left: `${lanePercent(start, window)}%`,
            width: `${lanePercent(end, window) - lanePercent(start, window)}%`,
          }}
        />
      ))}
      {incident.resolvedAt && (
        <span
          className="absolute -inset-y-0.5 w-0.5 rounded-xs bg-up"
          style={{ left: `${lanePercent(incident.resolvedAt, window)}%` }}
        />
      )}
    </div>
  );
}
