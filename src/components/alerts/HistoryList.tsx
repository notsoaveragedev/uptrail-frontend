import { Button } from "antd";
import { useState } from "react";
import { formatDateTime } from "@/lib/format";
import type { AlertEvent, AlertRule } from "@/types/alerts";
import type { Monitor } from "@/types/monitor";
import { AcknowledgeCell } from "./AcknowledgeCell";
import { EventStatus } from "./EventStatus";

type HistoryListProps = {
  events: AlertEvent[];
  rules: AlertRule[];
  monitors: Monitor[];
  onOpen: (eventId: string) => void;
};

const PAGE_STEP = 15;

export function HistoryList({ events, rules, monitors, onOpen }: HistoryListProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);

  return (
    <>
      <ul className="divide-y divide-line">
        {events.slice(0, visibleCount).map((event) => (
          <li key={event.id} className="relative flex flex-col gap-1.5 px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onOpen(event.id)}
                className="min-w-0 cursor-pointer truncate font-medium text-ink outline-none after:absolute after:inset-0 focus-visible:after:shadow-[inset_0_0_0_2px_var(--accent)]"
              >
                {rules.find((rule) => rule.id === event.ruleId)?.name ?? "Deleted rule"}
              </button>
              <EventStatus event={event} />
            </div>
            <div className="flex items-center justify-between gap-3 text-xs text-muted">
              <span className="truncate">
                {monitors.find((monitor) => monitor.id === event.monitorId)?.name}, {formatDateTime(event.firedAt)}
              </span>
              <span className="relative z-1 shrink-0">
                <AcknowledgeCell event={event} />
              </span>
            </div>
          </li>
        ))}
      </ul>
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
