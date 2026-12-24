import { Segmented } from "antd";
import { useId, useState } from "react";
import { TestPanel } from "@/components/monitor-form/TestPanel";
import { CustomInput } from "@/components/ui/CustomInput";
import { FieldShell } from "@/components/ui/FieldShell";
import { useForm } from "@/hooks/useForm";
import { listText } from "@/lib/list";
import { DEFAULT_VALUES, monthlyChecks } from "@/lib/monitorForm";
import { formatInterval, regionCity } from "@/lib/monitors";
import { INTERVAL_PRESETS, monitorNameFromUrl, type OnboardingDraft } from "@/lib/onboarding";
import { PLAN_LIMITS } from "@/lib/plans";
import { onboardingMonitorSchema } from "@/lib/schemas";
import { StepForm } from "./StepForm";

type MonitorStepProps = {
  value: OnboardingDraft["monitor"];
  onChange: (value: OnboardingDraft["monitor"]) => void;
  onBack: () => void;
  onSkip: () => void;
  onNext: () => void;
};

export function MonitorStep({ value, onChange, onBack, onSkip, onNext }: MonitorStepProps) {
  const [isNameEdited, setIsNameEdited] = useState(Boolean(value.name && value.name !== monitorNameFromUrl(value.url)));
  const intervalLabelId = useId();
  const values = { ...DEFAULT_VALUES, ...value };
  const { formProps, fieldErrors, isPending } = useForm({
    schema: onboardingMonitorSchema,
    onSubmit: async () => onNext(),
  });

  return (
    <StepForm
      formProps={formProps}
      title="What should we watch?"
      description={`Paste a URL. We'll check it from ${listText(values.regions.map(regionCity))}, and keep ${PLAN_LIMITS.free.historyDays} days of checks.`}
      isPending={isPending}
      onBack={onBack}
      onSkip={onSkip}
    >
      <CustomInput
        label="URL"
        name="url"
        inputMode="url"
        autoFocus
        placeholder="https://api.acme.com/health"
        value={value.url}
        onChange={(event) => {
          const url = event.target.value;
          onChange({ ...value, url, name: isNameEdited ? value.name : monitorNameFromUrl(url) });
        }}
        error={fieldErrors.url}
        className="font-mono"
      />
      <CustomInput
        label="Name"
        name="name"
        placeholder="Acme API"
        value={value.name}
        onChange={(event) => {
          setIsNameEdited(true);
          onChange({ ...value, name: event.target.value });
        }}
        error={fieldErrors.name}
      />
      <FieldShell
        label="Check every"
        labelId={intervalLabelId}
        hint={`About ${monthlyChecks(values).toLocaleString()} checks a month across ${values.regions.length} regions. ${formatInterval(PLAN_LIMITS.pro.minIntervalSec)} checks need Pro.`}
      >
        <Segmented
          aria-labelledby={intervalLabelId}
          value={value.intervalSec}
          onChange={(intervalSec) => onChange({ ...value, intervalSec })}
          options={INTERVAL_PRESETS}
          className="w-fit"
        />
      </FieldShell>
      <div className="rounded-lg border border-line">
        <TestPanel values={values} />
      </div>
    </StepForm>
  );
}
