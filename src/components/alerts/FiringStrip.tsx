import { SEVERITY_FILL } from "@/lib/alerts";
import { formatDay, plural } from "@/lib/format";
import type { Severity } from "@/types/alerts";

type FiringStripProps = {
  days: number[];
  counts: number[];
  severity: Severity;
  hoveredDay?: number | null;
  onHoverDay?: (day: number | null) => void;
};

const HEIGHTS = ["h-0.75", "h-1/2", "h-3/4", "h-full"];

function stripLabel(days: number[], counts: number[]) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total === 0) return `No alerts in ${days.length} days`;
  const busiest = Math.max(...counts);
  return `${plural(total, "alert")} in ${days.length} days, most on ${formatDay(days[counts.indexOf(busiest)])} with ${busiest}`;
}

export function FiringStrip({ days, counts, severity, hoveredDay = null, onHoverDay }: FiringStripProps) {
  return (
    <div
      role="img"
      aria-label={stripLabel(days, counts)}
      className="flex h-8"
      onPointerLeave={() => onHoverDay?.(null)}
    >
      {days.map((day, index) => (
        <span
          key={day}
          onPointerEnter={() => onHoverDay?.(day)}
          className={`flex min-w-0 flex-1 items-end rounded-xs px-px transition-colors ${hoveredDay === day ? "bg-ink/10" : ""}`}
        >
          <span
            className={`skyline-bar w-full rounded-xs ${HEIGHTS[Math.min(counts[index], HEIGHTS.length - 1)]} ${
              counts[index] > 0 ? SEVERITY_FILL[severity] : "bg-line"
            }`}
          />
        </span>
      ))}
    </div>
  );
}
