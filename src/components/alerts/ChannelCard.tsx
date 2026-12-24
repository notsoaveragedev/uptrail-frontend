import { Button, Dropdown } from "antd";
import { LuBadgeCheck, LuCircleAlert, LuEllipsis, LuPencil, LuSend, LuTrash2 } from "react-icons/lu";
import { useParams } from "react-router";
import { PermissionLink } from "@/components/rbac/PermissionLink";
import { TimeAgo } from "@/components/monitors/TimeAgo";
import { useChannelTest } from "@/hooks/useChannelTest";
import { useToast } from "@/hooks/useToast";
import { channelTargetText } from "@/lib/alertLists";
import { deliveryTrail } from "@/lib/alertStats";
import { paths } from "@/lib/paths";
import type { AlertChannel, AlertEvent, AlertRule } from "@/types/alerts";
import { ChannelIcon } from "./ChannelIcon";
import { DeliveryTrail } from "./DeliveryTrail";

type ChannelCardProps = {
  channel: AlertChannel;
  events: AlertEvent[];
  rules: AlertRule[];
  onEdit: () => void;
  onDelete: () => void;
};

const MAX_RULES = 2;

export function ChannelCard({ channel, events, rules, onEdit, onDelete }: ChannelCardProps) {
  const { orgSlug = "" } = useParams();
  const toast = useToast();
  const test = useChannelTest(orgSlug);
  const deliveries = deliveryTrail(events, channel.id);
  const lastFailure = deliveries.findLast((delivery) => !delivery.ok);

  async function sendTest() {
    const result = await test.send(channel);
    if (result.ok) toast.success("Test delivered", result.message);
    else toast.error(`Couldn't reach ${channel.name}`, result.message, { label: "Edit channel", onClick: onEdit });
  }

  const items = [
    { key: "edit", icon: <LuPencil />, label: "Edit", onClick: onEdit },
    { type: "divider" as const },
    { key: "delete", icon: <LuTrash2 />, label: "Delete", danger: true, onClick: onDelete },
  ];

  return (
    <li className="flex flex-col border-r border-b border-line bg-card">
      <div className="flex items-start gap-3 px-4 pt-3.5">
        <ChannelIcon type={channel.type} className="mt-0.75 size-4" />
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="truncate text-md font-medium">{channel.name}</h2>
          <span className="truncate font-mono text-xs text-muted">{channelTargetText(channel)}</span>
        </div>
        <VerifiedLabel isVerified={channel.verified} />
        <Dropdown trigger={["click"]} menu={{ items }} placement="bottomRight">
          <Button size="small" type="text" aria-label={`Actions for ${channel.name}`} icon={<LuEllipsis />} />
        </Dropdown>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <DeliveryTrail deliveries={deliveries} />
        {lastFailure && (
          <p className="text-xs text-down">
            Last failure: {lastFailure.error}, <TimeAgo timestamp={lastFailure.at} intervalMs={60_000} />
          </p>
        )}
      </div>
      <div className="flex min-h-12 items-center justify-between gap-3 border-t border-line px-4 py-2 text-xs text-muted">
        <span className="min-w-0">
          <UsedBy rules={rules} />
          <span className="block">
            {channel.lastTestAt ? (
              <>
                Tested <TimeAgo timestamp={channel.lastTestAt} intervalMs={60_000} />
              </>
            ) : (
              "Never tested"
            )}
          </span>
        </span>
        <Button size="small" icon={<LuSend />} loading={test.isSending} onClick={sendTest}>
          Send test
        </Button>
      </div>
    </li>
  );
}

function VerifiedLabel({ isVerified }: { isVerified: boolean }) {
  const Icon = isVerified ? LuBadgeCheck : LuCircleAlert;
  return (
    <span
      className={`flex h-6 shrink-0 items-center gap-1 text-xs font-medium ${isVerified ? "text-up" : "text-degraded"}`}
    >
      <Icon aria-hidden className="size-3.5" />
      {isVerified ? "Verified" : "Unverified"}
    </span>
  );
}

function UsedBy({ rules }: { rules: AlertRule[] }) {
  const { orgSlug = "" } = useParams();
  if (rules.length === 0) return "Not used by any rule";

  return (
    <span className="flex flex-wrap gap-x-1">
      Used by
      {rules.slice(0, MAX_RULES).map((rule, index) => (
        <span key={rule.id}>
          <PermissionLink
            permission="alert:manage"
            to={paths.alertRule(orgSlug, rule.id)}
            className="text-ink hover:text-ink hover:underline"
          >
            {rule.name}
          </PermissionLink>
          {index < Math.min(rules.length, MAX_RULES) - 1 && ","}
        </span>
      ))}
      {rules.length > MAX_RULES && <span>and {rules.length - MAX_RULES} more</span>}
    </span>
  );
}
