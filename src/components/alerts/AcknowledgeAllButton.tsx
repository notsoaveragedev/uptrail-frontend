import { Button } from "antd";
import { LuCheckCheck } from "react-icons/lu";
import { useParams } from "react-router";
import { useAcknowledgeAlert } from "@/api/alerts";
import { useToast } from "@/hooks/useToast";
import { needsAcknowledgement } from "@/lib/alertStats";
import { plural } from "@/lib/format";
import type { AlertEvent } from "@/types/alerts";

export function AcknowledgeAllButton({ events }: { events: AlertEvent[] }) {
  const { orgSlug = "" } = useParams();
  const toast = useToast();
  const acknowledge = useAcknowledgeAlert(orgSlug);
  const waiting = events.filter(needsAcknowledgement);
  if (waiting.length < 2) return null;

  function acknowledgeAll() {
    waiting.forEach((event) => acknowledge.mutate(event.id));
    toast.success("Alerts acknowledged", plural(waiting.length, "alert"));
  }

  return (
    <Button icon={<LuCheckCheck />} onClick={acknowledgeAll}>
      Acknowledge all ({waiting.length})
    </Button>
  );
}
