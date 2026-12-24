import { isDestructive } from "@/lib/audit";

export function AuditAction({ action }: { action: string }) {
  return <span className={`font-mono text-xs ${isDestructive(action) ? "text-down" : "text-ink"}`}>{action}</span>;
}
