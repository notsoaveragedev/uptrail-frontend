import { Checkbox, Tooltip } from "antd";
import { NotificationIcon } from "@/components/notifications/NotificationIcon";
import { CustomSelect } from "@/components/ui/CustomSelect";
import {
  isLockedPreference,
  isProjectScoped,
  NOTIFICATION_META,
  PREFERENCE_CHANNELS,
  PREFERENCE_DESCRIPTIONS,
  PREFERENCE_GRID,
} from "@/lib/notifications";
import type { NotificationPreference } from "@/types/account";

type PreferenceRowProps = {
  preference: NotificationPreference;
  weekCount: number;
  projectOptions: { value: string; label: string }[];
  onChange: (patch: Partial<NotificationPreference>) => void;
  onHover: (isHovered: boolean) => void;
};

export function PreferenceRow({ preference, weekCount, projectOptions, onChange, onHover }: PreferenceRowProps) {
  const { type } = preference;
  const { label } = NOTIFICATION_META[type];

  return (
    <li
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      className={`grid items-center gap-y-2 px-4 py-3 hover:bg-hover/50 md:px-5 ${PREFERENCE_GRID}`}
    >
      <span className="flex min-w-0 items-start gap-3 pr-3">
        <span aria-hidden className="mt-0.5">
          <NotificationIcon type={type} />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="font-medium text-ink">{label}</span>
          <span className="text-xs text-muted">{PREFERENCE_DESCRIPTIONS[type]}</span>
        </span>
      </span>
      <span className="font-mono text-xs text-muted max-md:hidden">{weekCount}</span>
      {PREFERENCE_CHANNELS.map((channel) => {
        const isLocked = isLockedPreference(type, channel.key);
        return (
          <span key={channel.key} className="justify-self-center">
            <Tooltip title={isLocked ? "Security emails can't be turned off." : null}>
              <Checkbox
                aria-label={`${channel.label} for ${label}`}
                checked={preference[channel.key]}
                disabled={isLocked}
                onChange={(event) => onChange({ [channel.key]: event.target.checked })}
              />
            </Tooltip>
          </span>
        );
      })}
      <span className="min-w-0 max-md:col-span-3 max-md:pl-7">
        {isProjectScoped(type) ? (
          <CustomSelect
            aria-label={`Projects for ${label}`}
            mode="multiple"
            size="small"
            variant="borderless"
            maxTagCount="responsive"
            placeholder="All projects"
            disabled={!preference.inApp && !preference.email}
            value={preference.projects}
            onChange={(projects) => onChange({ projects })}
            options={projectOptions}
            className="-ml-2 w-full"
          />
        ) : (
          <span className="text-muted">Every organization</span>
        )}
      </span>
    </li>
  );
}
