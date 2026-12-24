import type { ReactNode } from "react";
import { INCIDENT_PHASES, PHASE_FILL, PHASE_LABELS, responseSummary, SUMMARY_DAYS } from "@/lib/incidentPhases";
import { formatSpanShort } from "@/lib/incidents";
import { plural } from "@/lib/format";
import type { Incident } from "@/types/incident";

export function IncidentPanel({ incidents, now }: { incidents: Incident[]; now: number }) {
  const { count, acknowledgeMs, resolveMs, shares } = responseSummary(incidents, now);
  const basis = `${plural(count, "resolved incident")} in ${SUMMARY_DAYS} days`;

  return (
    <section
      aria-label={`Response over ${SUMMARY_DAYS} days`}
      className="grid grid-cols-2 gap-px border-b border-line bg-line lg:grid-cols-[14rem_14rem_minmax(0,1fr)]"
    >
      <PanelCell title="Median time to acknowledge">
        <PanelNumber ms={acknowledgeMs} />
      </PanelCell>
      <PanelCell title="Median time to resolve">
        <PanelNumber ms={resolveMs} />
      </PanelCell>
      <PanelCell title="Where the time goes" note={basis} className="col-span-2 lg:col-span-1">
        {count > 0 && (
          <>
            <div aria-hidden className="phase-bar mt-2 flex h-2 gap-px">
              {INCIDENT_PHASES.map((phase, index) => (
                <span key={phase} className={PHASE_FILL[phase]} style={{ width: `${shares[index].share * 100}%` }} />
              ))}
            </div>
            <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
              {shares.map(({ phase, share }) => (
                <li key={phase} className="flex items-center gap-1.5">
                  <span aria-hidden className={`size-2 rounded-xs ${PHASE_FILL[phase]}`} />
                  {PHASE_LABELS[phase]}
                  <span className="font-mono text-ink">{Math.round(share * 100)}%</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </PanelCell>
    </section>
  );
}

type PanelCellProps = { title: string; note?: string; className?: string; children: ReactNode };

function PanelCell({ title, note, className = "", children }: PanelCellProps) {
  return (
    <div className={`bg-card px-4 py-3.5 ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs">
        <h2 className="font-medium text-muted">{title}</h2>
        {note && <span className="text-subtle">{note}</span>}
      </div>
      {children}
    </div>
  );
}

function PanelNumber({ ms }: { ms: number | null }) {
  return <p className="display mt-1.5 text-title text-ink">{ms === null ? "—" : formatSpanShort(ms)}</p>;
}
