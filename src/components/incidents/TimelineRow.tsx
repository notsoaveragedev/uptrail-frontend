import { Tooltip } from "antd";
import { LuGlobe } from "react-icons/lu";
import { MarkdownText } from "@/components/ui/MarkdownText";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { formatClock, formatDateTime } from "@/lib/format";
import { timelineEntryId, timelineSentence } from "@/lib/incidents";
import { shortName } from "@/lib/people";
import type { TimelineEntry } from "@/types/incident";
import { IncidentStatusLabel } from "./IncidentStatusLabel";
import { TimelineIcon } from "./TimelineIcon";

export function TimelineRow({ entry, isNew }: { entry: TimelineEntry; isNew: boolean }) {
  const isUpdate = entry.kind === "update";

  return (
    <li
      id={timelineEntryId(entry.id)}
      tabIndex={-1}
      className={`flex gap-3 px-4 py-3 outline-none ${isNew ? "animate-flash" : ""}`}
    >
      <span className="flex size-6 shrink-0 items-center justify-center">
        {isUpdate ? (
          <PersonAvatar name={entry.author ?? "Uptrail"} hasTooltip={false} />
        ) : (
          <TimelineIcon entry={entry} className="size-4" />
        )}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
        {isUpdate ? <UpdateLine entry={entry} /> : <p className="text-muted">{timelineSentence(entry)}</p>}
        {isUpdate && entry.message && <MarkdownText source={entry.message} className="text-muted" />}
      </div>
      <Tooltip title={formatDateTime(entry.at)}>
        <time dateTime={new Date(entry.at).toISOString()} className="shrink-0 pt-1 font-mono text-xs text-subtle">
          {formatClock(entry.at)}
        </time>
      </Tooltip>
    </li>
  );
}

const UPDATE_VERBS = { declared: "declared the incident as", status_changed: "changed the status to" };

function UpdateLine({ entry }: { entry: TimelineEntry }) {
  const verb = entry.event === "declared" || entry.event === "status_changed" ? UPDATE_VERBS[entry.event] : null;

  return (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-muted">
      <span className="font-medium text-ink">{shortName(entry.author ?? "Uptrail")}</span>
      {verb && entry.status ? (
        <>
          {verb} <IncidentStatusLabel status={entry.status} />
        </>
      ) : (
        "posted an update"
      )}
      {entry.isPublic && (
        <span className="ml-1.5 inline-flex items-center gap-1 text-xs text-muted">
          <LuGlobe aria-hidden className="size-3" />
          Public
        </span>
      )}
    </p>
  );
}
