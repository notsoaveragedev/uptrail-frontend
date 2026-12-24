import { Button } from "antd";
import { useState } from "react";
import { CustomInput } from "@/components/ui/CustomInput";
import { useForm } from "@/hooks/useForm";
import { slugify } from "@/lib/format";
import type { OnboardingDraft } from "@/lib/onboarding";
import { onboardingProjectSchema } from "@/lib/schemas";
import { StepForm } from "./StepForm";

type ProjectStepProps = {
  value: OnboardingDraft["project"];
  onChange: (value: OnboardingDraft["project"]) => void;
  onBack: () => void;
  onNext: () => void;
};

export function ProjectStep({ value, onChange, onBack, onNext }: ProjectStepProps) {
  const [isEditingSlug, setIsEditingSlug] = useState(false);
  const { formProps, fieldErrors, isPending } = useForm({
    schema: onboardingProjectSchema,
    onSubmit: async () => onNext(),
  });

  return (
    <StepForm
      formProps={formProps}
      title="Name your first project"
      description="Projects group monitors by product or client. Most teams start with Production."
      isPending={isPending}
      onBack={onBack}
    >
      <CustomInput
        label="Project name"
        name="name"
        autoFocus
        onFocus={(event) => event.target.select()}
        value={value.name}
        onChange={(event) =>
          onChange({ name: event.target.value, slug: isEditingSlug ? value.slug : slugify(event.target.value) })
        }
        error={fieldErrors.name}
        hint={
          !isEditingSlug &&
          !fieldErrors.slug && (
            <span className="flex items-center gap-2">
              <span className="font-mono">projects/{value.slug || "…"}</span>
              <Button type="link" size="small" className="h-auto px-0 text-xs" onClick={() => setIsEditingSlug(true)}>
                Edit slug
              </Button>
            </span>
          )
        }
      />
      {isEditingSlug || fieldErrors.slug ? (
        <CustomInput
          label="Project slug"
          name="slug"
          autoFocus={isEditingSlug}
          value={value.slug}
          onChange={(event) => onChange({ ...value, slug: event.target.value.toLowerCase() })}
          prefix={<span className="text-muted">projects/</span>}
          className="font-mono [&_input]:font-mono"
          error={fieldErrors.slug}
        />
      ) : (
        <input type="hidden" name="slug" value={value.slug} />
      )}
    </StepForm>
  );
}
