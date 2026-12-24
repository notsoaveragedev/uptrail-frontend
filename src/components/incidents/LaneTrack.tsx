import type { PointerEvent, ReactNode } from "react";
import { lanePercent, type TimeWindow } from "@/lib/incidentLane";

export type LaneCursor = {
  window: TimeWindow;
  boundaries: number[];
  cursorAt: number | null;
  onMove: (at: number | null) => void;
};

type LaneTrackProps = {
  label: ReactNode;
  cursor: LaneCursor;
  className: string;
  children: ReactNode;
};

export function LaneTrack({ label, cursor, className, children }: LaneTrackProps) {
  const { window, boundaries, cursorAt, onMove } = cursor;

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const share = Math.min(1, Math.max(0, (event.clientX - left) / width));
    onMove(window.start + share * (window.end - window.start));
  }

  return (
    <div className="border-t border-line px-4 first-of-type:border-t-0 md:flex md:items-stretch md:gap-4">
      <div className="flex min-w-0 text-xs text-muted max-md:pt-2 md:w-40 md:shrink-0 md:items-center">{label}</div>
      <div
        className={`relative min-w-0 flex-1 ${className}`}
        onPointerMove={handleMove}
        onPointerLeave={() => onMove(null)}
      >
        {boundaries.map((at) => (
          <span
            key={at}
            aria-hidden
            className="absolute inset-y-0 w-px bg-line"
            style={{ left: `${lanePercent(at, window)}%` }}
          />
        ))}
        {children}
        {cursorAt !== null && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 w-px bg-ink/50"
            style={{ left: `${lanePercent(cursorAt, window)}%` }}
          />
        )}
      </div>
    </div>
  );
}
