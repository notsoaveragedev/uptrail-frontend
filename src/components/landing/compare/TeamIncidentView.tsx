import { useMemo } from "react";
import { LuLock } from "react-icons/lu";
import { IncidentStatusPill } from "@/components/incidents/IncidentStatusPill";
import { StatusDot } from "@/components/ui/StatusDot";
import { formatClock } from "@/lib/format";
import { REGION_ROWS, showcaseIncident, TEAM_NOTES } from "@/lib/statusCompare";

export function TeamIncidentView() {
  const incident = useMemo(() => showcaseIncident(), []);
  if (!incident) return null;

  return (
    <div className="mx-auto flex w-full max-w-160 flex-col gap-6 px-5 py-8 sm:px-8 sm:py-12">
      <header>
        <div className="flex items-center gap-2 text-sm text-muted">
          <IncidentStatusPill status={incident.status} />
          <span className="font-mono text-xs">#{incident.number}</span>
        </div>
        <h3 className="mt-3 text-lg font-semibold">{incident.title}</h3>
        <p className="mt-1 text-body text-muted">2 of 3 regions agree. {incident.assignee} is on it.</p>
      </header>

      <ul className="divide-y divide-line rounded-lg border border-line bg-card">
        {REGION_ROWS.map((region) => {
          const tone = region.status === "down" ? "text-down" : "text-up";
          return (
            <li key={region.code} className="flex items-center gap-3 px-4 py-3">
              <StatusDot className={tone} />
              <span className="font-mono text-xs">{region.code}</span>
              <span className="text-muted">{region.city}</span>
              <span className={`ml-auto font-mono text-xs ${tone}`}>{region.result}</span>
            </li>
          );
        })}
      </ul>

      <section aria-label="Team timeline">
        <h4 className="flex items-center gap-2 text-md font-semibold">
          <LuLock aria-hidden className="size-3.5 text-muted" />
          Only your team sees this
        </h4>
        <ol className="mt-4 flex flex-col gap-3.5">
          {TEAM_NOTES.map((note) => (
            <li key={note.text} className="flex items-baseline gap-4">
              <time className="shrink-0 font-mono text-xs text-subtle">
                {formatClock(incident.startedAt + note.afterMs)}
              </time>
              <span className={note.tone === "down" ? "text-down" : "text-ink"}>{note.text}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
