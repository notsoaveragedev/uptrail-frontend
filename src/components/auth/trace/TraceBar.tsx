import { Pill, type PillTone } from "@/components/landing/Pill";
import { getFinalReply, TRACE_FLOWS, type AuthTrace, type TraceFlow, type TraceMode } from "@/lib/authTrace";

const PILLS: Record<Exclude<TraceMode, "done" | "failed">, { tone: PillTone; label: string }> = {
  preview: { tone: "plain", label: "Preview" },
  waiting: { tone: "info", label: "Waiting for you" },
  sending: { tone: "info", label: "Sending" },
};

export function TraceBar({ trace, mode }: { trace: AuthTrace; mode: TraceMode }) {
  const flow: TraceFlow = TRACE_FLOWS[trace.flow];

  return (
    <div className="flex h-13 items-center justify-between gap-4 border-b border-line bg-canvas px-8">
      <p className="truncate font-medium">{flow.title}</p>
      {mode === "done" || mode === "failed" ? (
        <Pill tone={mode === "done" ? "up" : "down"} hasDot>
          {getFinalReply(flow, trace).label}
        </Pill>
      ) : (
        <Pill tone={PILLS[mode].tone} hasDot>
          {PILLS[mode].label}
        </Pill>
      )}
    </div>
  );
}
