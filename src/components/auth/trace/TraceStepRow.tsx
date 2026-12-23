import type { CSSProperties } from "react";
import { LuCheck, LuMinus, LuX } from "react-icons/lu";
import type { StepState, TraceStep } from "@/lib/authTrace";

const STATE_LABELS: Record<StepState, string> = {
  todo: "Not started",
  active: "Running",
  done: "Done",
  failed: "Failed",
  skipped: "Skipped",
};

const STATE_ICONS = {
  todo: null,
  active: null,
  done: <LuCheck />,
  failed: <LuX />,
  skipped: <LuMinus />,
};

export function TraceStepRow({ step, state }: { step: TraceStep; state: StepState }) {
  const isWork = step.from === step.to;
  const direction = step.to > step.from ? "right" : "left";
  const style = { "--lane": Math.min(step.from, step.to) } as CSSProperties;

  return (
    <li className="trace-step" data-state={state} data-kind={isWork ? "work" : "message"} style={style}>
      <p className="trace-label">
        <span aria-hidden className="trace-mark">
          {STATE_ICONS[state]}
        </span>
        {step.label}
        <span className="sr-only">({STATE_LABELS[state]})</span>
      </p>
      {!isWork && <span aria-hidden className="trace-arrow" data-direction={direction} />}
      <p className="trace-detail">{step.detail}</p>
    </li>
  );
}
