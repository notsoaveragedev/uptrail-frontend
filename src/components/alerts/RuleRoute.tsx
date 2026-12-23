import { Tooltip } from "antd";
import { Fragment } from "react";
import { LuArrowRight } from "react-icons/lu";
import { holdText } from "@/lib/alerts";
import type { AlertChannel, AlertRule } from "@/types/alerts";
import { ChannelIcon } from "./ChannelIcon";

type RuleRouteProps = {
  rule: AlertRule;
  channels: AlertChannel[];
};

export function RuleRoute({ rule, channels }: RuleRouteProps) {
  const stops = [
    { delay: holdText(rule.forSeconds), channelIds: rule.channelIds },
    ...rule.escalation.map((step) => ({ delay: `${step.afterMinutes}m`, channelIds: step.channelIds })),
  ];

  return (
    <span className="flex flex-wrap items-center gap-2 text-subtle">
      {stops.map((stop, index) => (
        <Fragment key={index}>
          {index > 0 && <LuArrowRight aria-hidden className="size-3" />}
          <span className="font-mono text-xs text-muted">{stop.delay}</span>
          <LuArrowRight aria-hidden className="size-3" />
          <RouteChannels channels={channels.filter((channel) => stop.channelIds.includes(channel.id))} />
        </Fragment>
      ))}
    </span>
  );
}

function RouteChannels({ channels }: { channels: AlertChannel[] }) {
  if (channels.length === 0) return <span className="text-xs text-degraded">No channel</span>;

  return (
    <Tooltip title={channels.map((channel) => channel.name).join(", ")}>
      <span className="flex items-center gap-1.5">
        {channels.map((channel) => (
          <span key={channel.id} className="flex">
            <ChannelIcon type={channel.type} className="size-3.5" />
            <span className="sr-only">{channel.name}</span>
          </span>
        ))}
      </span>
    </Tooltip>
  );
}
