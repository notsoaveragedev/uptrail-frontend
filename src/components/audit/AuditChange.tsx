import { auditChange } from "@/lib/audit";
import type { AuditEvent } from "@/types/audit";

export function AuditChange({ event }: { event: AuditEvent }) {
  const change = auditChange(event);
  if (!change) return null;

  return (
    <span className="flex min-w-0 items-baseline gap-1.5 font-mono text-xs">
      <span className="shrink-0 text-muted">{change.field}</span>
      <span className="truncate text-ink">{change.text}</span>
      {change.more > 0 && <span className="shrink-0 text-muted">+{change.more} more</span>}
    </span>
  );
}
