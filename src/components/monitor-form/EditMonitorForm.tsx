import { useQueryClient } from "@tanstack/react-query";
import { Button, Tabs } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router";
import { syncMonitorRule } from "@/api/alerts";
import { updateMonitor } from "@/api/monitors";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { PageHeader } from "@/components/ui/PageHeader";
import { SaveBar } from "@/components/ui/SaveBar";
import { useMonitorForm } from "@/hooks/useMonitorForm";
import { useSearchParam } from "@/hooks/useSearchParam";
import { useToast } from "@/hooks/useToast";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { focusFirstError } from "@/lib/dom";
import { plural } from "@/lib/format";
import { changedFields, EDIT_TABS, hasAlertChanges, isSameForm, MONITOR_TYPES, type StepKey } from "@/lib/monitorForm";
import { displayUrl } from "@/lib/monitors";
import { paths } from "@/lib/paths";
import { monitorConfig, saveMonitorConfig, updatedMonitor } from "@/mocks/monitorFactory";
import type { Monitor } from "@/types/monitor";
import { CheckPanel } from "./CheckPanel";
import { ChangeSummaryModal } from "./ChangeSummaryModal";
import { StepFields } from "./StepFields";

const EDIT_TAB_KEYS = EDIT_TABS.map((item) => item.key);

type EditMonitorFormProps = {
  orgSlug: string;
  monitor: Monitor;
};

export function EditMonitorForm({ orgSlug, monitor }: EditMonitorFormProps) {
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [tab, setTab] = useSearchParam("tab", EDIT_TAB_KEYS, "request", { replace: true });
  const [initialValues] = useState(() => monitorConfig(monitor));
  const { values, errors, update, validate, reset } = useMonitorForm(initialValues);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const detailPath = paths.monitor(orgSlug, monitor.id);
  const isDirty = !isSameForm(values, initialValues);
  const changes = changedFields(initialValues, values);
  const typeOption = MONITOR_TYPES.find((option) => option.value === values.type);
  const { allowLeave } = useUnsavedChangesGuard({
    isDirty,
    title: "Discard your changes?",
    description: `Your edits to ${monitor.name} haven't been saved.`,
  });

  function reviewChanges() {
    const invalidStep = validate(["type", ...EDIT_TABS.map((item) => item.key)]);
    if (!invalidStep) return setIsReviewOpen(true);
    if (invalidStep !== "type") setTab(invalidStep);
    focusFirstError();
  }

  async function save() {
    setIsSaving(true);
    saveMonitorConfig(monitor.id, values);
    const updated = updatedMonitor(monitor, values);
    await updateMonitor(queryClient, orgSlug, updated);
    if (hasAlertChanges(initialValues, values)) syncMonitorRule(queryClient, orgSlug, updated, values);
    allowLeave();
    toast.success("Monitor updated", `${values.name.trim()} uses the new config from the next check.`);
    navigate(detailPath);
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={`Edit ${monitor.name}`}
        meta={
          <p className="truncate font-mono text-xs">
            {monitor.method} {displayUrl(monitor.url)}
          </p>
        }
        actions={<Button onClick={() => navigate(detailPath)}>Close</Button>}
      />

      <div className="grid grid-cols-1 overflow-clip rounded-lg border border-line bg-card xl:grid-cols-[minmax(0,1fr)_24rem]">
        <section aria-label="Monitor settings" className="min-w-0">
          <div className="border-b border-line px-4 py-4 md:px-5">
            <CustomSelect
              label="Monitor type"
              value={values.type}
              onChange={(type) => update({ type })}
              options={MONITOR_TYPES.map(({ value, label }) => ({ value, label }))}
              hint={typeOption?.description}
              className="w-full sm:max-w-72"
            />
          </div>
          <Tabs
            activeKey={tab}
            onChange={(key) => setTab(key as StepKey)}
            className="px-4 pb-5 md:px-5"
            items={EDIT_TABS.map((item) => ({
              key: item.key,
              label: item.label,
              children: (
                <StepFields
                  step={item.key as Exclude<StepKey, "review" | "type">}
                  values={values}
                  errors={errors}
                  onChange={update}
                />
              ),
            }))}
          />
        </section>
        <CheckPanel values={values} onEdit={setTab} />
      </div>

      <SaveBar
        isVisible={isDirty}
        summary={plural(changes.length, "unsaved change")}
        saveLabel="Review & save"
        onDiscard={() => reset(initialValues)}
        onSave={reviewChanges}
      />
      <ChangeSummaryModal
        open={isReviewOpen}
        changes={changes}
        isSaving={isSaving}
        onConfirm={save}
        onCancel={() => setIsReviewOpen(false)}
      />
    </div>
  );
}
