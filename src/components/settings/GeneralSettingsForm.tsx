import { useQueryClient } from "@tanstack/react-query";
import { Alert } from "antd";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { slugAvailabilityQuery, useSaveOrgSettings } from "@/api/org";
import { LogoUpload } from "@/components/status-pages/LogoUpload";
import { CustomInput } from "@/components/ui/CustomInput";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { SaveBar } from "@/components/ui/SaveBar";
import { useConfirm } from "@/hooks/useConfirm";
import { useForm } from "@/hooks/useForm";
import { useNow } from "@/hooks/useNow";
import { useToast } from "@/hooks/useToast";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { plural } from "@/lib/format";
import { paths } from "@/lib/paths";
import { orgSettingsSchema } from "@/lib/schemas";
import { formatInZone, timezoneOptions } from "@/lib/timezones";
import type { OrgSettings } from "@/types/workspace";
import { OrgDangerRows } from "./OrgDangerRows";
import { SettingsFrame } from "./SettingsFrame";
import { SettingsRow } from "./SettingsRow";
import { SlugField } from "./SlugField";

const FORM_ID = "org-settings";

export function GeneralSettingsForm({ settings }: { settings: OrgSettings }) {
  const { orgSlug = "" } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const queryClient = useQueryClient();
  const save = useSaveOrgSettings(orgSlug);
  const now = useNow(30_000);
  const [draft, setDraft] = useState(settings);
  const changes = (Object.keys(settings) as (keyof OrgSettings)[]).filter((key) => draft[key] !== settings[key]);
  const guard = useUnsavedChangesGuard({
    isDirty: changes.length > 0,
    title: "Discard unsaved settings?",
    description: "Your changes to the organization settings will be lost.",
  });

  const { formProps, fieldErrors, setFieldErrors, formError, isPending } = useForm({
    schema: orgSettingsSchema,
    onSubmit: async (values) => {
      if (values.slug !== settings.slug && !(await confirmSlug(values.slug))) return;
      const next = { ...draft, ...values };
      await save.mutateAsync(next);
      setDraft(next);
      toast.success(
        "Settings saved",
        values.slug !== settings.slug ? `New address: uptrail.app/${values.slug}` : undefined,
      );
      guard.allowLeave();
      if (values.slug !== orgSlug) navigate(paths.settings(values.slug), { replace: true });
    },
  });

  async function confirmSlug(slug: string) {
    if (!(await queryClient.fetchQuery(slugAvailabilityQuery(slug, settings.slug)))) {
      setFieldErrors({ slug: `${slug} is taken.` });
      return false;
    }
    return confirm({
      title: `Change the address to uptrail.app/${slug}?`,
      description: "Old app links stop working. Status page links stay the same.",
      confirmLabel: "Change address",
    });
  }

  function discard() {
    setDraft(settings);
    setFieldErrors({});
  }

  function update<Key extends keyof OrgSettings>(key: Key, value: OrgSettings[Key]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="flex flex-col gap-4">
      {formError && <Alert type="error" showIcon title={formError} />}
      <SettingsFrame title="General">
        <form id={FORM_ID} {...formProps} className="divide-y divide-line">
          <SettingsRow title="Organization name" description="Shown in the sidebar, emails and invitations.">
            <CustomInput
              aria-label="Organization name"
              name="name"
              value={draft.name}
              onChange={(event) => update("name", event.target.value)}
              error={fieldErrors.name}
            />
          </SettingsRow>
          <SettingsRow title="Address" description="The slug in every app URL for this organization.">
            <SlugField
              value={draft.slug}
              currentSlug={settings.slug}
              error={fieldErrors.slug}
              onChange={(slug) => update("slug", slug)}
            />
          </SettingsRow>
          <SettingsRow title="Logo" description="Square SVG or PNG, at least 128 px. Shown in the sidebar and emails.">
            <LogoUpload
              title={draft.name}
              logoUrl={draft.logoUrl}
              color="var(--accent)"
              onChange={(logoUrl) => update("logoUrl", logoUrl)}
            />
          </SettingsRow>
          <SettingsRow
            title="Default timezone"
            description="Used for maintenance windows, reports and the dates in emails."
          >
            <input type="hidden" name="timezone" value={draft.timezone} />
            <CustomSelect
              aria-label="Default timezone"
              showSearch
              optionFilterProp="label"
              value={draft.timezone}
              onChange={(timezone) => update("timezone", timezone)}
              options={timezoneOptions()}
              hint={
                <span>
                  It's <span className="font-mono text-ink">{formatInZone(now, draft.timezone)}</span> there now
                </span>
              }
            />
          </SettingsRow>
        </form>
        <OrgDangerRows />
      </SettingsFrame>
      <SaveBar
        isVisible={changes.length > 0}
        summary={plural(changes.length, "unsaved change")}
        formId={FORM_ID}
        isSaving={isPending}
        onDiscard={discard}
      />
    </div>
  );
}
