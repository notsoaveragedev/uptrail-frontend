import { useNow } from "@/hooks/useNow";
import { nextEscalation } from "@/lib/alertStats";
import { formatElapsed, formatTime } from "@/lib/format";
import type { AlertChannel, AlertEvent, AlertRule } from "@/types/alerts";

type RuleActivityProps = {
  rule: AlertRule;
  openEvent: AlertEvent | undefined;
  channels: AlertChannel[];
};

export function RuleActivity({ rule, openEvent, channels }: RuleActivityProps) {
  const now = useNow(15_000);
  if (!openEvent || !rule.enabled) return null;

  return (
    <span className="text-xs text-muted">
      <span className="text-down">Firing {formatElapsed(now - openEvent.firedAt)}</span>
      {", "}
      {followUp(rule, openEvent, channels, now)}
    </span>
  );
}

function followUp(rule: AlertRule, event: AlertEvent, channels: AlertChannel[], now: number) {
  if (event.acknowledgedBy) return `acknowledged by ${event.acknowledgedBy}`;
  const next = nextEscalation(rule, event);
  if (!next) return "nobody has acknowledged";
  const names = channels.filter((channel) => next.channelIds.includes(channel.id)).map((channel) => channel.name);
  const target = names.join(", ");
  if (next.at <= now) return `${target} due ${formatTime(next.at)}`;
  return `${target} in ${formatElapsed(next.at - now)} if nobody acknowledges`;
}
