import { IncidentStatusLabel } from "@/components/incidents/IncidentStatusLabel";
import { MarkdownText } from "@/components/ui/MarkdownText";
import { formatDay, formatTime } from "@/lib/format";
import { updatesOldestFirst } from "@/lib/publicStatus";
import type { PublicIncident } from "@/types/statusPage";
import { noticeGrid } from "./layout";

export function IncidentUpdates({ incident, isMobile }: { incident: PublicIncident; isMobile: boolean }) {
  const updates = updatesOldestFirst(incident).toReversed();

  return (
    <section aria-label="Updates, newest first">
      <ol>
        {updates.map((update) => (
          <li key={update.id} className={noticeGrid(isMobile)}>
            <time dateTime={new Date(update.at).toISOString()}>
              {formatDay(update.at)}
              <span className="ml-2 font-mono text-xs text-muted">{formatTime(update.at)}</span>
            </time>
            <div className="flex min-w-0 flex-col gap-1">
              <IncidentStatusLabel status={update.status} />
              <MarkdownText source={update.message} className="text-muted" />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
