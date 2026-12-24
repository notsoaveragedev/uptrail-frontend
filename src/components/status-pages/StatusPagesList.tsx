import { useState } from "react";
import { UptimeValue } from "@/components/monitors/UptimeValue";
import { DayStrip } from "@/components/public-status/DayStrip";
import type { PageWithSnapshot } from "@/hooks/useStatusSnapshots";
import { formatDay } from "@/lib/format";
import {
  allIncidents,
  allComponents,
  dayIncidentText,
  MOBILE_STRIP_DAYS,
  snapshotDays,
  snapshotUptime,
  worstStatus,
} from "@/lib/publicStatus";
import type { StatusPage } from "@/types/statusPage";
import { OverallStatusLabel } from "./OverallStatusLabel";
import { PageMenu } from "./PageMenu";
import { PageTitle } from "./PageTitle";

type DeleteHandler = { onDelete: (page: StatusPage) => void };
type StatusPagesListProps = DeleteHandler & { rows: PageWithSnapshot[] };

export function StatusPagesList({ rows, onDelete }: StatusPagesListProps) {
  return (
    <ul data-ruler className="divide-y divide-line">
      {rows.map((row) => (
        <StatusPageItem key={row.page.id} {...row} onDelete={onDelete} />
      ))}
    </ul>
  );
}

function StatusPageItem({ page, snapshot, onDelete }: PageWithSnapshot & DeleteHandler) {
  const [cursorDay, setCursorDay] = useState<number | null>(null);
  const days = snapshotDays(snapshot).slice(-MOBILE_STRIP_DAYS);
  const incidents = allIncidents(snapshot);
  const activeDay = cursorDay === null ? undefined : days[cursorDay];

  return (
    <li className="flex flex-col gap-3 px-4 py-3.5">
      <div className="flex items-start justify-between gap-3">
        <PageTitle page={page} />
        <PageMenu page={page} status={snapshot.overall} onDelete={onDelete} />
      </div>
      <DayStrip
        days={days}
        incidents={incidents}
        label={`${page.title}, daily uptime`}
        cursor={{ day: cursorDay, onChange: setCursorDay }}
        liveStatus={worstStatus(allComponents(snapshot))}
      />
      <div className="flex items-center justify-between gap-3">
        {activeDay ? (
          <span className="min-w-0 truncate">
            {formatDay(activeDay.date)}, {dayIncidentText(activeDay, incidents)}
          </span>
        ) : (
          <OverallStatusLabel status={snapshot.overall} />
        )}
        <UptimeValue value={activeDay ? activeDay.uptime : snapshotUptime(snapshot, MOBILE_STRIP_DAYS)} />
      </div>
    </li>
  );
}
