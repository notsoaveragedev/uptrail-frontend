import { LuSlack } from "react-icons/lu";
import { CustomInput } from "@/components/ui/CustomInput";
import { SwitchField } from "@/components/ui/SwitchField";
import { useForm } from "@/hooks/useForm";
import type { OnboardingDraft } from "@/lib/onboarding";
import { onboardingAlertsSchema } from "@/lib/schemas";
import { StepForm } from "./StepForm";

type AlertsStepProps = {
  value: OnboardingDraft["alerts"];
  monitorName: string | null;
  onChange: (value: OnboardingDraft["alerts"]) => void;
  onBack: () => void;
  onSkip: () => void;
  onNext: () => void;
};

export function AlertsStep({ value, monitorName, onChange, onBack, onSkip, onNext }: AlertsStepProps) {
  const { formProps, fieldErrors, isPending } = useForm({
    schema: onboardingAlertsSchema,
    onSubmit: async () => onNext(),
  });

  return (
    <StepForm
      formProps={formProps}
      title="Where should alerts go?"
      description={
        monitorName
          ? `If ${monitorName} stays down for 2 minutes, we'll send an alert here.`
          : "You have no monitor yet, so we'll keep this ready for your first one."
      }
      isPending={isPending}
      onBack={onBack}
      onSkip={onSkip}
    >
      <CustomInput
        label="Email"
        name="email"
        type="email"
        autoFocus
        value={value.email}
        onChange={(event) => onChange({ ...value, email: event.target.value })}
        error={fieldErrors.email}
      />
      <div className="flex flex-col gap-4 border-t border-line pt-5">
        <SwitchField
          name="isSlackOn"
          icon={<LuSlack aria-hidden className="size-4 text-muted" />}
          label="Also send to Slack"
          hint="Posts in a channel through an incoming webhook."
          checked={value.isSlackOn}
          onChange={(isSlackOn) => onChange({ ...value, isSlackOn, slackUrl: "" })}
        />
        {value.isSlackOn ? (
          <CustomInput
            label="Slack webhook URL"
            name="slackUrl"
            placeholder="https://hooks.slack.com/services/…"
            value={value.slackUrl}
            onChange={(event) => onChange({ ...value, slackUrl: event.target.value })}
            error={fieldErrors.slackUrl}
            hint="This link is a secret, so we don't save it on this device. Paste it again if you reload."
            className="font-mono"
          />
        ) : (
          <input type="hidden" name="slackUrl" value="" />
        )}
      </div>
    </StepForm>
  );
}
