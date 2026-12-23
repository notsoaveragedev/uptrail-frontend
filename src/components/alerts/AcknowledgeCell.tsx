import { Button } from "antd";
import { useParams } from "react-router";
import { useAcknowledgeAlert } from "@/api/alerts";
import { useToast } from "@/hooks/useToast";
import { needsAcknowledgement } from "@/lib/alertStats";
import { formatElapsed } from "@/lib/format";
import type { AlertEvent } from "@/types/alerts";

export function AcknowledgeCell({ event }: { event: AlertEvent }) {
  const { orgSlug = "" } = useParams();
  const toast = useToast();
  const acknowledge = useAcknowledgeAlert(orgSlug);

  if (event.acknowledgedBy) {
    return (
      <span className="block truncate text-muted">
        {event.acknowledgedBy}
        {event.acknowledgedAt && (
          <span className="text-xs text-subtle"> in {formatElapsed(event.acknowledgedAt - event.firedAt)}</span>
        )}
      </span>
    );
  }
  if (!needsAcknowledgement(event)) return <span className="text-subtle">Not acknowledged</span>;

  return (
    <Button
      size="small"
      onClick={() =>
        acknowledge.mutate(event.id, {
          onError: () => toast.error("Couldn't acknowledge the alert", "Try again in a moment."),
        })
      }
    >
      Acknowledge
    </Button>
  );
}
