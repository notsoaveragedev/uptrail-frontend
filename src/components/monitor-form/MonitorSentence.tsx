import { monitorSentence } from "@/lib/monitorSentence";
import type { MonitorFormValues, StepKey } from "@/lib/monitorForm";

type MonitorSentenceProps = { values: MonitorFormValues; onEdit: (step: StepKey) => void };

export function MonitorSentence({ values, onEdit }: MonitorSentenceProps) {
  return (
    <p className="text-md leading-7 text-muted">
      {monitorSentence(values).map(({ text, step, isMissing }, index) =>
        step ? (
          <button
            key={index}
            type="button"
            onClick={() => onEdit(step)}
            className={`max-w-[95%] cursor-pointer truncate border-b align-bottom transition-colors ${isMissing ? "border-dashed border-subtle text-subtle hover:text-ink" : "border-line-strong font-medium text-ink hover:border-ink"}`}
          >
            {text}
          </button>
        ) : (
          <span key={index}>{text}</span>
        ),
      )}
    </p>
  );
}
