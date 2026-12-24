import { LuCheck } from "react-icons/lu";

type StepBarProps = {
  steps: readonly { key: string; label: string; isSkipped?: boolean }[];
  current: number;
  furthest: number;
  label: string;
  onSelect?: (index: number) => void;
};

export function StepBar({ steps, current, furthest, label, onSelect }: StepBarProps) {
  return (
    <nav aria-label={label} className="border-b border-line">
      <p className="px-4 pt-3 text-muted md:hidden">
        Step {current + 1} of {steps.length}, <span className="text-ink">{steps[current].label}</span>
      </p>
      <ol className="flex gap-1 px-4 py-3 md:gap-0 md:divide-x md:divide-line md:p-0">
        {steps.map((step, index) => {
          const isCurrent = index === current;
          const isPast = !isCurrent && index < furthest;
          const isDone = isPast && !step.isSkipped;
          const isReachable = onSelect !== undefined && !isCurrent && index <= furthest;
          return (
            <li key={step.key} className="flex-1">
              <button
                type="button"
                disabled={!isReachable}
                aria-label={isPast ? `${step.label}, ${isDone ? "done" : "skipped"}` : step.label}
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => onSelect?.(index)}
                className={`relative flex h-6 w-full items-center gap-2 md:h-11 md:px-4 ${isReachable ? "cursor-pointer hover:text-ink md:hover:bg-hover" : ""} ${isCurrent ? "font-medium text-ink" : isPast ? "text-muted" : "text-subtle"}`}
              >
                <span className="w-3.5 font-mono text-xs max-md:hidden">
                  {isDone ? <LuCheck aria-hidden className="size-3.5" /> : index + 1}
                </span>
                <span className="truncate max-md:hidden">{step.label}</span>
                <span
                  aria-hidden
                  className={`absolute inset-x-0 h-1 rounded-xs max-md:top-1/2 max-md:-translate-y-1/2 md:-bottom-px md:h-0.5 md:rounded-none ${isCurrent ? "bg-ink" : isDone ? "bg-muted md:bg-transparent" : "bg-line-strong md:bg-transparent"}`}
                />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
