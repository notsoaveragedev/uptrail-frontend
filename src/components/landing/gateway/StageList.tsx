import { LuCheck, LuMinus, LuTriangleAlert, LuX } from "react-icons/lu";
import { STAGES, type StageId, type StageState } from "@/lib/gateway";
import { Pill } from "../Pill";

const TONES = {
  ok: { icon: LuCheck, className: "text-up", pill: "plain" },
  notice: { icon: LuTriangleAlert, className: "text-degraded", pill: "degraded" },
  fail: { icon: LuX, className: "text-down", pill: "down" },
} as const;

export function StageList({ states }: { states: Record<StageId, StageState> }) {
  return (
    <ol className="overflow-hidden rounded-lg border border-line bg-white">
      {STAGES.map(({ id, label }) => {
        const state = states[id];
        return (
          <li
            key={id}
            data-status={state.status}
            className="stage relative flex h-12 items-center gap-3 border-b border-line px-4 last:border-b-0"
          >
            <span className="grid size-5 place-items-center">
              <StageMark state={state} />
            </span>
            <span className="stage-label text-body">{label}</span>
            <span key={state.note} className="enter ml-auto">
              {state.status === "skipped" && <span className="font-mono text-xs text-subtle">skipped</span>}
              {state.note && <Pill tone={TONES[state.tone].pill}>{state.note}</Pill>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function StageMark({ state }: { state: StageState }) {
  if (state.status === "skipped") return <LuMinus aria-hidden className="size-4 text-subtle" />;
  if (state.status === "idle") return <span aria-hidden className="size-1.5 rounded-full bg-line-strong" />;
  if (state.status === "active") return <span aria-hidden className="stage-pulse size-2 rounded-full bg-accent" />;
  const { icon: Icon, className } = TONES[state.tone];
  return <Icon aria-hidden className={`enter size-4 ${className}`} />;
}
