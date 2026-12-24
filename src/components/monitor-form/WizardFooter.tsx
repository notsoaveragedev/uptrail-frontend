import { Button } from "antd";
import { LuArrowLeft } from "react-icons/lu";
import { STEPS } from "@/lib/monitorForm";

type WizardFooterProps = {
  step: number;
  isCreating: boolean;
  onBack: () => void;
  onSaveDraft: () => void;
};

export function WizardFooter({ step, isCreating, onBack, onSaveDraft }: WizardFooterProps) {
  const isLast = step === STEPS.length - 1;

  return (
    <footer className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3 md:px-5">
      {step > 0 && (
        <Button type="text" icon={<LuArrowLeft />} onClick={onBack} className="mr-auto -ml-3 text-muted">
          Back
        </Button>
      )}
      <Button onClick={onSaveDraft} className="ml-auto max-sm:hidden">
        Save draft
      </Button>
      <Button type="primary" htmlType="submit" loading={isCreating} className="max-sm:ml-auto">
        {isLast ? "Create monitor" : `Next: ${STEPS[step + 1].label}`}
      </Button>
    </footer>
  );
}
