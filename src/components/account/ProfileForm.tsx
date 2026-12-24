import { Alert, Button, Segmented } from "antd";
import { useState } from "react";
import { useSaveAccount } from "@/api/account";
import { SettingsFrame } from "@/components/settings/SettingsFrame";
import { SettingsRow } from "@/components/settings/SettingsRow";
import { CustomInput } from "@/components/ui/CustomInput";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { SaveBar } from "@/components/ui/SaveBar";
import { useForm } from "@/hooks/useForm";
import { useLazyDisclosure } from "@/hooks/useLazyDisclosure";
import { useToast } from "@/hooks/useToast";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { plural } from "@/lib/format";
import { profileSchema } from "@/lib/schemas";
import { localTimezone, timezoneOptions } from "@/lib/timezones";
import { useThemeMode, type ThemePreference } from "@/theme/ThemeContext";
import type { Account } from "@/types/account";
import { AvatarUpload } from "./AvatarUpload";
import { ChangeEmailModal } from "./ChangeEmailModal";
import { DayRuler } from "./DayRuler";
import { EmailRow } from "./EmailRow";
import { ThemePreview } from "./ThemePreview";

const FORM_ID = "profile";

const THEMES: { value: ThemePreference; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Match system" },
];

export function ProfileForm({ account }: { account: Account }) {
  const toast = useToast();
  const save = useSaveAccount();
  const emailModal = useLazyDisclosure();
  const { preference, setPreference } = useThemeMode();
  const [name, setName] = useState(account.name);
  const [timezone, setTimezone] = useState(account.timezone);
  const changes = [name !== account.name, timezone !== account.timezone].filter(Boolean).length;
  const guard = useUnsavedChangesGuard({
    isDirty: changes > 0,
    title: "Discard profile changes?",
    description: "Your changes to your profile haven't been saved.",
  });

  const { formProps, fieldErrors, setFieldErrors, formError, isPending } = useForm({
    schema: profileSchema,
    onSubmit: async (values) => {
      await save.mutateAsync({ ...account, ...values });
      guard.allowLeave();
      toast.success("Profile saved");
    },
  });

  function discard() {
    setName(account.name);
    setTimezone(account.timezone);
    setFieldErrors({});
  }

  function changePhoto(avatarUrl: string | null) {
    save.mutate({ ...account, avatarUrl });
    if (avatarUrl) return;
    toast.success("Photo removed", undefined, { label: "Undo", onClick: () => save.mutate(account) });
  }

  return (
    <div className="flex flex-col gap-4">
      {formError && <Alert type="error" showIcon title={formError} />}
      <SettingsFrame title="Profile">
        <form id={FORM_ID} {...formProps} className="divide-y divide-line">
          <SettingsRow title="Photo" description="Shown in the sidebar and your account menu.">
            <AvatarUpload name={account.name} avatarUrl={account.avatarUrl} onChange={changePhoto} />
          </SettingsRow>
          <SettingsRow title="Name" description="How teammates see you across Uptrail.">
            <CustomInput
              aria-label="Name"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              error={fieldErrors.name}
            />
          </SettingsRow>
          <EmailRow account={account} onChange={emailModal.open} />
          <SettingsRow title="Timezone" description="Used for the times in your emails and reports.">
            <input type="hidden" name="timezone" value={timezone} />
            <div className="flex flex-col gap-4">
              <div className="flex gap-2">
                <div className="min-w-0 flex-1">
                  <CustomSelect
                    aria-label="Timezone"
                    showSearch
                    optionFilterProp="label"
                    value={timezone}
                    onChange={setTimezone}
                    options={timezoneOptions()}
                  />
                </div>
                <Button size="large" onClick={() => setTimezone(localTimezone())}>
                  Detect
                </Button>
              </div>
              <DayRuler timezone={timezone} />
            </div>
          </SettingsRow>
          <SettingsRow title="Theme" description="Applies right away, on this device only.">
            <Segmented
              block
              aria-label="Theme"
              value={preference}
              onChange={setPreference}
              options={THEMES.map(({ value, label }) => ({
                value,
                label: <ThemePreview preference={value} label={label} />,
              }))}
            />
          </SettingsRow>
        </form>
      </SettingsFrame>
      <SaveBar
        isVisible={changes > 0}
        summary={plural(changes, "unsaved change")}
        formId={FORM_ID}
        isSaving={isPending}
        onDiscard={discard}
      />
      {/* Outside the form: a submit inside the modal would bubble up and save the profile too. */}
      {emailModal.hasOpened && (
        <ChangeEmailModal account={account} open={emailModal.isOpen} onClose={emailModal.close} />
      )}
    </div>
  );
}
