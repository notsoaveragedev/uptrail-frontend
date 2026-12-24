import { IncidentStatusLabel } from "@/components/incidents/IncidentStatusLabel";
import { TimeAgo } from "@/components/monitors/TimeAgo";
import { MarkdownText } from "@/components/ui/MarkdownText";
import { paths } from "@/lib/paths";
import { incidentAnchorId, latestUpdate } from "@/lib/publicStatus";
import type { PublicIncident } from "@/types/statusPage";
import { LiveDuration } from "./LiveDuration";
import { noticeGrid } from "./layout";
import { StatusLink } from "./StatusLink";

type OpenIncidentRowProps = {
  incident: PublicIncident;
  slug: string;
  isPreview: boolean;
  isMobile: boolean;
};

export function OpenIncidentRow({ incident, slug, isPreview, isMobile }: OpenIncidentRowProps) {
  const update = latestUpdate(incident);

  return (
    <article id={incidentAnchorId(incident.id)} className={noticeGrid(isMobile)}>
      <IncidentStatusLabel status={incident.status} />
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="font-medium">{incident.title}</h3>
        {update && (
          <>
            <MarkdownText source={update.message} className="text-muted" />
            <span className="text-xs text-subtle">
              Updated <TimeAgo timestamp={update.at} intervalMs={30_000} />
              {incident.components.length > 0 && `, affects ${incident.components.join(" and ")}`}
            </span>
          </>
        )}
      </div>
      <div className={`flex gap-x-3 gap-y-1 ${isMobile ? "items-center" : "flex-col items-end"}`}>
        <span>
          <LiveDuration since={incident.startedAt} />
        </span>
        <StatusLink to={paths.publicIncident(slug, incident.id)} isPreview={isPreview}>
          View incident
        </StatusLink>
      </div>
    </article>
  );
}
