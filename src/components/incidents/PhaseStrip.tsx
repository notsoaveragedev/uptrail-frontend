import { useNow } from "@/hooks/useNow";
import { formatTime } from "@/lib/format";
import { PHASE_FILL, PHASE_LABELS, phaseSteps, type PhaseStep } from "@/lib/incidentPhases";
import { formatSpan, isIncidentOpen } from "@/lib/incidents";
import { shortName } from "@/lib/people";
import type { Incident } from "@/types/incident";

export function PhaseStrip({ incident }: { incident: Incident }) {
  const now = Math.max(useNow(), incident.updatedAt);
  const isOpen = isIncidentOpen(incident);

  return (
    <dl className="grid grid-cols-2 gap-px border-b border-line bg-line sm:grid-cols-4">
      {phaseSteps(incident, now).map((step) => (
        <div key={step.phase} className="flex flex-col gap-1 bg-card px-4 py-3.5">
          <dt className="flex items-center gap-1.5 text-xs font-medium text-muted">
            <span aria-hidden className={`size-2 rounded-xs ${PHASE_FILL[step.phase]}`} />
            {PHASE_LABELS[step.phase]}
          </dt>
          <dd>
            {step.startedAt === null ? (
              <span className="display text-title text-subtle">{isOpen ? "Not yet" : "Skipped"}</span>
            ) : (
              <>
                <span className="display block text-title text-ink">{formatSpan(step.ms)}</span>
                <span className="text-xs text-muted">{startText(step, step.startedAt)}</span>
              </>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function startText({ phase, author }: PhaseStep, startedAt: number) {
  const time = `from ${formatTime(startedAt)}`;
  return author && phase !== "waiting" ? `${time}, ${shortName(author)}` : time;
}
