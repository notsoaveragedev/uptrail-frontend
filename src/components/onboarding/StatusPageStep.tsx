import { isStatusSlugFree } from "@/api/onboarding";
import { CustomInput } from "@/components/ui/CustomInput";
import { SwitchField } from "@/components/ui/SwitchField";
import { useForm } from "@/hooks/useForm";
import type { OnboardingDraft } from "@/lib/onboarding";
import { onboardingStatusPageSchema } from "@/lib/schemas";
import { STATUS_HOST } from "@/lib/statusPages";
import { StepForm } from "./StepForm";

type StatusPageStepProps = {
  value: OnboardingDraft["statusPage"];
  onChange: (value: OnboardingDraft["statusPage"]) => void;
  onBack: () => void;
  onFinish: () => Promise<void>;
};

export function StatusPageStep({ value, onChange, onBack, onFinish }: StatusPageStepProps) {
  const { formProps, fieldErrors, setFieldErrors, isPending } = useForm({
    schema: onboardingStatusPageSchema,
    onSubmit: async ({ isEnabled, slug }) => {
      if (isEnabled && !(await isStatusSlugFree(slug))) {
        setFieldErrors({ slug: `${slug} is taken. Try another address.` });
        return;
      }
      await onFinish();
    },
  });

  return (
    <StepForm
      formProps={formProps}
      title="Want a public status page?"
      description="Show your users what's up and what's down. It's free on every plan."
      submitLabel="Finish setup"
      isPending={isPending}
      focusTitle
      onBack={onBack}
    >
      <SwitchField
        name="isEnabled"
        label="Create a status page"
        hint="It starts as a draft only your team can see."
        checked={value.isEnabled}
        onChange={(isEnabled) => onChange({ ...value, isEnabled })}
      />
      {value.isEnabled ? (
        <div className="flex flex-col gap-5 border-t border-line pt-5">
          <CustomInput
            label="Title"
            name="title"
            value={value.title}
            onChange={(event) => onChange({ ...value, isCustomized: true, title: event.target.value })}
            error={fieldErrors.title}
          />
          <CustomInput
            label="Address"
            name="slug"
            value={value.slug}
            onChange={(event) => onChange({ ...value, isCustomized: true, slug: event.target.value.toLowerCase() })}
            prefix={<span className="text-muted">{STATUS_HOST}/status/</span>}
            className="font-mono [&_input]:font-mono"
            error={fieldErrors.slug}
          />
        </div>
      ) : (
        <>
          <input type="hidden" name="title" value="" />
          <input type="hidden" name="slug" value="" />
        </>
      )}
    </StepForm>
  );
}
