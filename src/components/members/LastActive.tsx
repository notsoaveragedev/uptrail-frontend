import { TimeAgo } from "@/components/monitors/TimeAgo";
import { useNow } from "@/hooks/useNow";

const ACTIVE_NOW_MS = 5 * 60_000;

export function LastActive({ timestamp }: { timestamp: number }) {
  const now = useNow(60_000);
  if (now - timestamp < ACTIVE_NOW_MS) return <span className="text-xs text-up">Active now</span>;
  return (
    <span className="font-mono text-xs text-muted">
      <TimeAgo timestamp={timestamp} intervalMs={60_000} />
    </span>
  );
}
