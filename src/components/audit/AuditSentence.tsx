import { auditPhrase, isDestructive } from "@/lib/audit";
import type { AuditEvent } from "@/types/audit";

type AuditSentenceProps = { event: AuditEvent; onOpen: (id: string) => void; className?: string };

export function AuditSentence({ event, onOpen, className = "truncate" }: AuditSentenceProps) {
  const { verb, noun, name } = auditPhrase(event);

  return (
    <button
      type="button"
      data-audit-id={event.id}
      onClick={() => onOpen(event.id)}
      className={`max-w-full cursor-pointer text-left text-muted ${className}`}
    >
      <span className={isDestructive(event.action) ? "text-down" : ""}>{verb}</span> {noun}{" "}
      <span className="font-medium text-ink">{name}</span>
    </button>
  );
}
