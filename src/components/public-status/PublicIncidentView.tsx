import { LuArrowLeft } from "react-icons/lu";
import { paths } from "@/lib/paths";
import { formatSpan, INCIDENT_STATUS_TONE } from "@/lib/incidents";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type { PublicIncident, StatusSnapshot } from "@/types/statusPage";
import { IncidentPhases } from "./IncidentPhases";
import { IncidentUpdates } from "./IncidentUpdates";
import { FRAME } from "./layout";
import { LiveDuration } from "./LiveDuration";
import { PublicShell } from "./PublicShell";
import { StatusLink } from "./StatusLink";
import { SubscribeButton } from "./SubscribeButton";
import { ToneIcon } from "./ToneIcon";

type PublicIncidentViewProps = {
  snapshot: StatusSnapshot;
  incident: PublicIncident;
  isStale: boolean;
  onSubscribe: (email: string) => Promise<void>;
};

export function PublicIncidentView({ snapshot, incident, isStale, onSubscribe }: PublicIncidentViewProps) {
  const isMobile = useMediaQuery("(max-width: 767px)");

  return (
    <PublicShell theme={snapshot.theme}>
      <StatusLink
        to={paths.publicStatus(snapshot.slug)}
        className="flex w-fit items-center gap-1.5 text-accent hover:text-accent"
      >
        <LuArrowLeft aria-hidden className="size-3.5" />
        {snapshot.title} status
      </StatusLink>
      <h1 tabIndex={-1} className="display text-title outline-none">
        {incident.title}
      </h1>
      <div className={FRAME}>
        <div className={`flex gap-3 ${isMobile ? "p-4" : "items-center p-5"}`}>
          <ToneIcon tone={INCIDENT_STATUS_TONE[incident.status]} className={isMobile ? "mt-1 size-5" : "size-5"} />
          <p className="text-lead font-medium tracking-tight">
            <IncidentSentence incident={incident} />
          </p>
        </div>
        {isStale && (
          <p role="status" className="border-t border-line px-5 py-3 text-degraded">
            Can't reach the status server. This may be out of date.
          </p>
        )}
        <IncidentPhases incident={incident} isMobile={isMobile} />
        <IncidentUpdates incident={incident} isMobile={isMobile} />
        <div
          className={`flex flex-wrap items-center justify-between gap-3 border-t border-line py-3.5 ${isMobile ? "px-4" : "px-5"}`}
        >
          <p className="text-muted">Get an email when {snapshot.title} posts an update.</p>
          <SubscribeButton title={snapshot.title} isCompact={false} onSubscribe={onSubscribe} />
        </div>
      </div>
    </PublicShell>
  );
}

function IncidentSentence({ incident }: { incident: PublicIncident }) {
  const { components, resolvedAt, startedAt } = incident;
  const subject = components.length > 0 ? components.join(" and ") : "This service";
  const verb = components.length > 1 ? "are" : "is";
  if (resolvedAt) {
    return (
      <>
        {subject} {verb} working again. It lasted {formatSpan(resolvedAt - startedAt)}.
      </>
    );
  }
  return (
    <>
      {subject} {verb} affected. Open for <LiveDuration since={startedAt} />.
    </>
  );
}
