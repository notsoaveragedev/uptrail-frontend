import { useNow } from "@/hooks/useNow";
import { nextCheckIn } from "@/lib/monitorDetail";
import { formatInterval } from "@/lib/monitors";
import type { Monitor } from "@/types/monitor";

export function NextCheck({ monitor }: { monitor: Monitor }) {
  const now = useNow();
  if (monitor.status === "paused") return <span className="text-xs text-muted">Checks are paused</span>;

  const intervalMs = monitor.intervalSec * 1000;
  const leftMs = nextCheckIn(monitor.lastCheckedAt ?? now, intervalMs, now);
  const leftSec = Math.ceil(leftMs / 1000);

  return (
    <span className="flex items-center gap-3 text-xs text-muted">
      <span className="tabular-nums">Next check in {leftSec < 60 ? `${leftSec}s` : `${Math.ceil(leftSec / 60)}m`}</span>
      <span
        aria-hidden
        title={`Every ${formatInterval(monitor.intervalSec)}`}
        className="h-1 w-20 overflow-hidden rounded-full bg-line"
      >
        <span
          className="block h-full origin-left bg-accent transition-transform duration-1000 ease-linear motion-reduce:transition-none"
          style={{ transform: `scaleX(${1 - leftMs / intervalMs})` }}
        />
      </span>
    </span>
  );
}
