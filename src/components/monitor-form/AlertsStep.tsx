import { Checkbox } from "antd";
import { useId } from "react";
import type { IconType } from "react-icons";
import { LuHash, LuMail, LuWebhook } from "react-icons/lu";
import { FieldShell } from "@/components/ui/FieldShell";
import { SwitchField } from "@/components/ui/SwitchField";
import { plural } from "@/lib/format";
import { toggleItem } from "@/lib/list";
import {
  alertRuleFor,
  CHANNELS,
  type ChannelId,
  type MonitorFieldProps,
  type MonitorFormValues,
} from "@/lib/monitorForm";

const CHANNEL_ICONS: Record<ChannelId, IconType> = { email: LuMail, slack: LuHash, discord: LuWebhook };

export function AlertsStep({ values, errors, onChange }: MonitorFieldProps) {
  const channelsLabelId = useId();
  const channelsMessageId = useId();

  return (
    <div className="flex flex-col gap-6">
      <SwitchField
        label="Create an alert rule"
        hint="Opens an incident and tells the channels below when the monitor fails."
        checked={values.createAlertRule}
        onChange={(createAlertRule) => onChange({ createAlertRule })}
      />
      {values.createAlertRule && <AlertPath values={values} />}

      {values.createAlertRule ? (
        <FieldShell label="Notify" labelId={channelsLabelId} error={errors.channels} messageId={channelsMessageId}>
          <div
            role="group"
            aria-labelledby={channelsLabelId}
            aria-describedby={errors.channels ? channelsMessageId : undefined}
            className="divide-y divide-line overflow-hidden rounded-lg border border-line"
          >
            {CHANNELS.map((channel) => {
              const Icon = CHANNEL_ICONS[channel.id];
              return (
                <label key={channel.id} className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-hover/50">
                  <Checkbox
                    checked={values.channels.includes(channel.id)}
                    onChange={() => onChange({ channels: toggleItem(values.channels, channel.id) })}
                  />
                  <Icon aria-hidden className="size-4 text-muted" />
                  <span className="flex flex-col">
                    <span className="font-medium text-ink">{channel.label}</span>
                    <span className="text-xs text-muted">{channel.detail}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </FieldShell>
      ) : (
        <p className="text-muted">This monitor won't alert anyone. You can add a rule later from the Alerts page.</p>
      )}
    </div>
  );
}

function AlertPath({ values }: { values: MonitorFormValues }) {
  const [condition, delay] = alertRuleFor(values).split(" for ");
  const isSent = values.channels.length > 0;

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 rounded-lg border border-line bg-panel px-4 py-3 text-xs">
      <code className="font-mono text-ink">{condition}</code>
      <span aria-hidden className="h-px min-w-4 flex-1 bg-line-strong" />
      {delay && (
        <>
          <span className="text-muted">
            still true after <span className="font-mono text-ink">{delay}</span>
          </span>
          <span aria-hidden className="h-px min-w-4 flex-1 bg-line-strong" />
        </>
      )}
      <span className="text-ink">Incident opens</span>
      <span
        aria-hidden
        className={`h-0 min-w-4 flex-1 border-t ${isSent ? "border-line-strong" : "border-dashed border-degraded"}`}
      />
      <span className={isSent ? "text-ink" : "text-degraded"}>
        {isSent ? `${plural(values.channels.length, "channel")} told` : "Nobody told"}
      </span>
    </div>
  );
}
