import { Button } from "antd";
import { formatDay, formatTime } from "@/lib/format";
import { formatSpanShort } from "@/lib/incidents";
import { paths } from "@/lib/paths";
import { historyEntries, incidentAnchorId, quietRangeText } from "@/lib/publicStatus";
import type { PublicIncident } from "@/types/statusPage";
import { FRAME, noticeGrid } from "./layout";
import { StatusLink } from "./StatusLink";

type PastIncidentsProps = {
  history: PublicIncident[];
  slug: string;
  shownDays: number;
  historyDays: number;
  now: number;
  isPreview: boolean;
  isMobile: boolean;
  onLoadOlder: () => void;
};

export function PastIncidents({
  history,
  slug,
  shownDays,
  historyDays,
  now,
  isPreview,
  isMobile,
  onLoadOlder,
}: PastIncidentsProps) {
  return (
    <section aria-labelledby="past-incidents" className={FRAME}>
      <h2 id="past-incidents" className={`py-3.5 text-md font-medium ${isMobile ? "px-4" : "px-5"}`}>
        Past incidents
      </h2>
      <ol>
        {historyEntries(history, Math.min(shownDays, historyDays), now).map((entry) =>
          entry.kind === "quiet" ? (
            <li key={entry.to} className={`${noticeGrid(isMobile)} py-2.5! text-muted`}>
              <span>{quietRangeText(entry)}</span>
              <span>No incidents</span>
            </li>
          ) : (
            entry.incidents.map((incident) => (
              <li key={incident.id} id={incidentAnchorId(incident.id)} className={noticeGrid(isMobile)}>
                <span>
                  {formatDay(incident.startedAt)}
                  <span className="ml-2 font-mono text-xs text-muted">{formatTime(incident.startedAt)}</span>
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <StatusLink
                    to={paths.publicIncident(slug, incident.id)}
                    isPreview={isPreview}
                    className="w-fit font-medium text-ink hover:text-ink"
                  >
                    {incident.title}
                  </StatusLink>
                  <span className="text-muted">{incident.components.join(", ")}</span>
                </span>
                {incident.resolvedAt && (
                  <span className="text-muted">
                    Lasted <span className="text-ink">{formatSpanShort(incident.resolvedAt - incident.startedAt)}</span>
                  </span>
                )}
              </li>
            ))
          ),
        )}
      </ol>
      {shownDays < historyDays && (
        <div className="border-t border-line p-2">
          <Button type="text" block onClick={onLoadOlder}>
            Load older
          </Button>
        </div>
      )}
    </section>
  );
}
