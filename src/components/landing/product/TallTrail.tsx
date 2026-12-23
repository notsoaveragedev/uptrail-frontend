import { STATUS_FILL } from "@/lib/status";
import type { MonitorStatus } from "@/types/monitor";

export function TallTrail({ checks, className = "h-16" }: { checks: MonitorStatus[]; className?: string }) {
  return (
    <span aria-hidden className={`flex items-end gap-0.5 ${className}`}>
      {checks.map((check, index) => (
        <span
          key={index}
          className={`w-0.75 shrink-0 rounded-xs ${STATUS_FILL[check]} ${check === "down" ? "h-2/5" : index % 3 ? "h-4/5" : "h-full"}`}
        />
      ))}
    </span>
  );
}
