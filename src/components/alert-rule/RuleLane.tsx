import type { ReactNode } from "react";
import { ChannelIcon } from "@/components/alerts/ChannelIcon";
import { holdText } from "@/lib/alerts";
import type { AlertChannel } from "@/types/alerts";
import type { RuleDraft } from "./ruleFormUtils";

type RuleLaneProps = {
  draft: RuleDraft;
  channels: AlertChannel[];
};

export function RuleLane({ draft, channels }: RuleLaneProps) {
  const pick = (ids: string[]) => channels.filter((channel) => ids.includes(channel.id));

  return (
    <div className="overflow-hidden border-t border-line">
      <ol aria-label="What happens, in order" className="-mr-px -mb-px flex flex-wrap">
        <Stop fill="bg-degraded" title="Condition true">
          Every check is evaluated
        </Stop>
        <Stop fill="bg-degraded" title={draft.forSeconds === 0 ? "No hold" : `Holds ${holdText(draft.forSeconds)}`}>
          {draft.forSeconds === 0 ? "The first failing check fires" : "Resets if a check passes"}
        </Stop>
        <Stop fill="bg-down" title={draft.autoIncident ? "Fires, opens an incident" : "Fires"}>
          <ChannelNames channels={pick(draft.channelIds)} />
        </Stop>
        {draft.escalation.map((step) => (
          <Stop key={step.id} fill="bg-accent" title={`${step.afterMinutes}m, no reply`}>
            <ChannelNames channels={pick(step.channelIds)} />
          </Stop>
        ))}
      </ol>
    </div>
  );
}

function Stop({ fill, title, children }: { fill: string; title: string; children: ReactNode }) {
  return (
    <li className="flex min-w-0 grow basis-full flex-col gap-1 border-r border-b border-line px-5 py-3 sm:basis-44">
      <span className="flex items-center gap-2 font-medium">
        <span aria-hidden className={`h-3 w-0.75 rounded-xs ${fill}`} />
        {title}
      </span>
      <span className="text-xs text-muted">{children}</span>
    </li>
  );
}

function ChannelNames({ channels }: { channels: AlertChannel[] }) {
  if (channels.length === 0) return <span className="text-degraded">No channel yet</span>;
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1">
      {channels.map((channel) => (
        <span key={channel.id} className="flex items-center gap-1.5">
          <ChannelIcon type={channel.type} className="size-3" />
          {channel.name}
        </span>
      ))}
    </span>
  );
}
