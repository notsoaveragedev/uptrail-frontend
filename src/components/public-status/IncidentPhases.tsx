import { PhaseBar } from "@/components/incidents/PhaseBar";
import { useNow } from "@/hooks/useNow";
import { formatDateTime } from "@/lib/format";
import { PHASE_LABELS, phaseTotals } from "@/lib/incidentPhases";
import { formatSpan } from "@/lib/incidents";
import { PUBLIC_PHASE_FILL, PUBLIC_PHASES, publicPhases } from "@/lib/publicStatus";
import type { PublicIncident } from "@/types/statusPage";

export function IncidentPhases({ incident, isMobile }: { incident: PublicIncident; isMobile: boolean }) {
  const now = Math.max(useNow(), incident.startedAt);
  const segments = publicPhases(incident, now);
  const totals = phaseTotals(segments);
  const end = incident.resolvedAt ?? now;
  const gutter = isMobile ? "px-4" : "px-5";
  const label = PUBLIC_PHASES.map((phase) => `${PHASE_LABELS[phase]} ${formatSpan(totals[phase])}`).join(", ");

  return (
    <section aria-label="Response so far" className="border-t border-line">
      <dl className="grid grid-cols-3 gap-px bg-line">
        {PUBLIC_PHASES.map((phase) => (
          <div key={phase} className={`flex flex-col gap-1 bg-card py-3.5 ${gutter}`}>
            <dt className="flex items-center gap-2 text-xs text-muted">
              <span aria-hidden className={`size-2 shrink-0 max-md:hidden ${PUBLIC_PHASE_FILL[phase]}`} />
              {PHASE_LABELS[phase]}
            </dt>
            <dd
              className={`m-0 font-medium ${totals[phase] ? "" : "text-subtle"} ${isMobile ? "text-md" : "text-lead"}`}
            >
              {totals[phase] ? formatSpan(totals[phase]) : "Not yet"}
            </dd>
          </div>
        ))}
      </dl>
      <div className={`flex flex-col gap-2 border-t border-line py-4 ${gutter}`}>
        <PhaseBar
          segments={segments}
          resolvedAt={incident.resolvedAt}
          window={{ start: incident.startedAt, end }}
          label={label}
          fills={PUBLIC_PHASE_FILL}
          className="h-3"
        />
        <div className="flex justify-between text-xs text-muted">
          <span>Started {formatDateTime(incident.startedAt)}</span>
          <span>{incident.resolvedAt ? `Resolved ${formatDateTime(incident.resolvedAt)}` : "Now"}</span>
        </div>
      </div>
    </section>
  );
}
