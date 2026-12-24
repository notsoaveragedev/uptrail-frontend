import { useQuery } from "@tanstack/react-query";
import { Button, Checkbox } from "antd";
import { useState } from "react";
import { Link } from "react-router";
import { useSaveNotificationPreferences } from "@/api/account";
import { notificationsQuery } from "@/api/notifications";
import { SettingsFrame } from "@/components/settings/SettingsFrame";
import { SaveBar } from "@/components/ui/SaveBar";
import { useNow } from "@/hooks/useNow";
import { useProjectOptions } from "@/hooks/useProject";
import { useToast } from "@/hooks/useToast";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { lastOrg } from "@/lib/currentOrg";
import { plural } from "@/lib/format";
import {
  applyPreset,
  countPreferenceChanges,
  isLockedPreference,
  matchingPreset,
  notificationsInWindow,
  PREFERENCE_CHANNELS,
  PREFERENCE_GRID,
  PREFERENCE_GROUPS,
  PREFERENCE_PRESETS,
  replayWindow,
  type PreferenceChannel,
} from "@/lib/notifications";
import { paths } from "@/lib/paths";
import type { NotificationPreference } from "@/types/account";
import type { NotificationType } from "@/types/workspace";
import { NotificationReplay } from "./NotificationReplay";
import { PreferenceRow } from "./PreferenceRow";

type NotificationPreferencesFormProps = { preferences: NotificationPreference[]; email: string; timezone: string };

export function NotificationPreferencesForm({ preferences, email, timezone }: NotificationPreferencesFormProps) {
  const org = lastOrg();
  const toast = useToast();
  const now = useNow(60_000);
  const save = useSaveNotificationPreferences();
  const projectOptions = useProjectOptions(org.slug);
  const { data: notifications = [] } = useQuery(notificationsQuery(org.slug));
  const [draft, setDraft] = useState(preferences);
  const [activeType, setActiveType] = useState<NotificationType | null>(null);
  const events = notificationsInWindow(notifications, replayWindow(now));
  const changes = countPreferenceChanges(preferences, draft);
  const guard = useUnsavedChangesGuard({
    isDirty: changes > 0,
    title: "Discard notification changes?",
    description: "Your notification preferences haven't been saved.",
  });

  function update(type: NotificationType, patch: Partial<NotificationPreference>) {
    setDraft((current) => current.map((item) => (item.type === type ? { ...item, ...patch } : item)));
  }

  function toggleChannel(channel: PreferenceChannel, isOn: boolean) {
    setDraft((current) =>
      current.map((item) => (isLockedPreference(item.type, channel) ? item : { ...item, [channel]: isOn })),
    );
  }

  async function submit() {
    await save.mutateAsync(draft);
    guard.allowLeave();
    toast.success("Notification preferences saved");
  }

  return (
    <div className="flex flex-col gap-4">
      <SettingsFrame title="Notifications">
        <PresetBar draft={draft} onChange={setDraft} />
        <NotificationReplay events={events} saved={preferences} draft={draft} activeType={activeType} now={now} />
        <ColumnHeader draft={draft} onToggle={toggleChannel} />
        {PREFERENCE_GROUPS.map((group) => (
          <section key={group.label} className="border-b border-line">
            <h3 className="border-b border-line bg-panel px-4 py-1.5 text-xs font-medium text-muted md:px-5">
              {group.label}
            </h3>
            <ul className="divide-y divide-line">
              {draft
                .filter((item) => group.types.includes(item.type))
                .map((preference) => (
                  <PreferenceRow
                    key={preference.type}
                    preference={preference}
                    weekCount={events.filter((event) => event.type === preference.type).length}
                    projectOptions={projectOptions}
                    onChange={(patch) => update(preference.type, patch)}
                    onHover={(isHovered) => setActiveType(isHovered ? preference.type : null)}
                  />
                ))}
            </ul>
          </section>
        ))}
        <p className="px-4 py-3 text-xs text-muted md:px-5">
          Emails go to <span className="text-ink">{email}</span> with times in {timezone}.{" "}
          <Link to={paths.account("profile")}>Change either in Profile</Link>
        </p>
      </SettingsFrame>
      <SaveBar
        isVisible={changes > 0}
        summary={plural(changes, "unsaved change")}
        isSaving={save.isPending}
        onDiscard={() => setDraft(preferences)}
        onSave={submit}
      />
    </div>
  );
}

type PresetBarProps = {
  draft: NotificationPreference[];
  onChange: (preferences: NotificationPreference[]) => void;
};

function PresetBar({ draft, onChange }: PresetBarProps) {
  const active = matchingPreset(draft);

  return (
    <div className="flex min-h-14 flex-wrap items-center gap-2 border-b border-line p-3 pl-4 md:pl-5">
      <span className="mr-2 text-muted">Start from</span>
      {PREFERENCE_PRESETS.map((preset) => (
        <Button
          key={preset.key}
          aria-pressed={active === preset.key}
          className={active === preset.key ? "border-ink bg-hover" : ""}
          onClick={() => onChange(applyPreset(draft, preset.key))}
        >
          {preset.label}
        </Button>
      ))}
    </div>
  );
}

type ColumnHeaderProps = {
  draft: NotificationPreference[];
  onToggle: (channel: PreferenceChannel, isOn: boolean) => void;
};

function ColumnHeader({ draft, onToggle }: ColumnHeaderProps) {
  return (
    <div
      className={`grid items-end border-b border-line px-4 py-2.5 text-xs font-medium text-muted md:px-5 ${PREFERENCE_GRID}`}
    >
      <span>Event</span>
      <span className="max-md:hidden">Last 7 days</span>
      {PREFERENCE_CHANNELS.map(({ key, label }) => {
        const editable = draft.filter((item) => !isLockedPreference(item.type, key));
        const count = editable.filter((item) => item[key]).length;
        return (
          <span key={key} className="flex flex-col items-center gap-1">
            {label}
            <Checkbox
              aria-label={`All ${label.toLowerCase()} notifications`}
              checked={count === editable.length}
              indeterminate={count > 0 && count < editable.length}
              onChange={(event) => onToggle(key, event.target.checked)}
            />
          </span>
        );
      })}
      <span className="max-md:hidden">Projects</span>
    </div>
  );
}
