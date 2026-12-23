import { useCountUp } from "@/hooks/useCountUp";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import {
  getFinalReply,
  getStepState,
  TRACE_FLOWS,
  type AuthTrace,
  type TraceFlow,
  type TraceMode,
} from "@/lib/authTrace";
import { RequestCard } from "./RequestCard";
import { TraceBar } from "./TraceBar";
import { TraceStepRow } from "./TraceStepRow";
import "./trace.css";

const PREVIEW_PACE_MS = 950;
const SENDING_PACE_MS = 180;

type TracePanelProps = { trace: AuthTrace; mode: TraceMode; values: Record<string, string> };

export function TracePanel({ trace, mode, values }: TracePanelProps) {
  const flow: TraceFlow = TRACE_FLOWS[trace.flow];
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const isSending = mode === "sending";
  const count = useCountUp(flow.steps.length, isSending ? SENDING_PACE_MS : PREVIEW_PACE_MS, `${trace.flow}:${mode}`);
  const completed = prefersReducedMotion ? flow.steps.length : count;
  const steps = [...flow.steps.slice(0, -1), getFinalReply(flow, trace)];

  return (
    <aside
      aria-label={flow.title}
      className="relative isolate hidden flex-col overflow-hidden border-l border-line xl:flex"
    >
      <TraceBar trace={trace} mode={mode} />
      <div className="trace-stage grid-lines flex-1" data-mode={mode}>
        <div aria-hidden className="sky-wash" />
        <div className="trace-diagram">
          <ul className="grid grid-cols-3" aria-label="Who is involved">
            {flow.actors.map((actor, index) => (
              <li key={actor} className="trace-actor" data-busy={isSending && index === 1}>
                <span>{actor}</span>
              </li>
            ))}
          </ul>
          <div className="trace-lanes" aria-hidden>
            <span />
            <span />
            <span />
          </div>
          <RequestCard fields={flow.fields} values={values} isLive={mode === "waiting"} />
          <ol>
            {steps.map((step, index) => (
              <TraceStepRow key={index} step={step} state={getStepState(flow, mode, completed, index)} />
            ))}
          </ol>
        </div>
      </div>
    </aside>
  );
}
