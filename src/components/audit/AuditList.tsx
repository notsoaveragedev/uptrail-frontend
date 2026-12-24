import { Button } from "antd";
import { useState } from "react";
import { DayHeader } from "@/components/ui/DayHeader";
import { groupByDay } from "@/lib/dates";
import { formatTime } from "@/lib/format";
import type { AuditEvent } from "@/types/audit";
import { AuditChange } from "./AuditChange";
import { AuditSentence } from "./AuditSentence";

const PAGE_STEP = 50;

type AuditListProps = { events: AuditEvent[]; now: number; onOpen: (id: string) => void };

export function AuditList({ events, now, onOpen }: AuditListProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);
  const days = groupByDay(events.slice(0, visibleCount), (event) => event.at, now);

  return (
    <>
      {days.map((day) => (
        <section key={day.key} aria-label={day.label}>
          <DayHeader label={day.label} className="border-y border-line" />
          <ul className="divide-y divide-line">
            {day.items.map((event) => (
              <li key={event.id} className="relative flex flex-col gap-0.5 px-4 py-2.5">
                <span className="flex items-baseline justify-between gap-3 text-xs text-muted">
                  <span className="truncate text-ink">{event.actor.name}</span>
                  <span className="shrink-0 font-mono">{formatTime(event.at)}</span>
                </span>
                <AuditSentence event={event} onOpen={onOpen} className="after:absolute after:inset-0" />
                <AuditChange event={event} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      {visibleCount < events.length && (
        <div className="border-t border-line p-3">
          <Button className="w-full" onClick={() => setVisibleCount(visibleCount + PAGE_STEP)}>
            Show more ({events.length - visibleCount} left)
          </Button>
        </div>
      )}
    </>
  );
}
