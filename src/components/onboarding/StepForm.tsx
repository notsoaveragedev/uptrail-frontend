import { Button } from "antd";
import { useId, type FormHTMLAttributes, type ReactNode } from "react";
import { StepHeading } from "./StepHeading";

type StepFormProps = {
  formProps: FormHTMLAttributes<HTMLFormElement>;
  title: string;
  description: ReactNode;
  submitLabel?: string;
  isPending: boolean;
  focusTitle?: boolean;
  onBack?: () => void;
  onSkip?: () => void;
  children: ReactNode;
};

export function StepForm({
  formProps,
  title,
  description,
  submitLabel = "Continue",
  isPending,
  focusTitle = false,
  onBack,
  onSkip,
  children,
}: StepFormProps) {
  const headingId = useId();

  return (
    <form {...formProps} aria-labelledby={headingId} className="flex min-w-0 flex-col">
      <StepHeading id={headingId} title={title} description={description} autoFocus={focusTitle} />
      <div className="flex flex-1 flex-col gap-5 px-4 py-5 md:px-6 md:py-6">{children}</div>
      <div className="flex items-center gap-2 border-t border-line px-4 py-3 md:px-6">
        {onBack && (
          <Button disabled={isPending} onClick={onBack}>
            Back
          </Button>
        )}
        <div className="ml-auto flex gap-2">
          {onSkip && (
            <Button type="text" disabled={isPending} onClick={onSkip}>
              Skip
            </Button>
          )}
          <Button type="primary" htmlType="submit" loading={isPending}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
