import { useState, type PointerEvent } from "react";
import { HISTORY_RANGE_TEXT, RANGE_MS, type HistoryRange } from "@/lib/alertLists";
import { responseOf, responseSummary } from "@/lib/alertStats";
import { MINUTE_MS } from "@/lib/dates";
import { formatDateTime, formatDay, formatElapsed, formatTime, plural } from "@/lib/format";
import type { AlertEvent, AlertRule } from "@/types/alerts";

type AlertTimelineProps = {
  events: AlertEvent[];
  rules: AlertRule[];
  range: HistoryRange;
  now: number;
  onOpen: (eventId: string) => void;
};

const SCALE_MINUTES = 60;
const GRID_MINUTES = [60, 40, 20];

function barHeight(ms: number) {
  return Math.min(100, (ms / (SCALE_MINUTES * MINUTE_MS)) * 100);
}

export function AlertTimeline({ events, rules, range, now, onOpen }: AlertTimelineProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const span = RANGE_MS[range];
  const from = now - span;
  const formatPoint = range === "24h" ? formatTime : formatDay;
  const hovered = events.find((event) => event.id === hoveredId);

  function nearestEvent(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const time = from + ((event.clientX - box.left) / box.width) * span;
    return events.reduce<AlertEvent | null>(
      (best, item) => (!best || Math.abs(item.firedAt - time) < Math.abs(best.firedAt - time) ? item : best),
      null,
    );
  }

  return (
    <section aria-label="Response times" className="flex min-w-0 flex-col border-b border-line">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 text-xs">
        {hovered ? <EventReadout event={hovered} rules={rules} now={now} /> : <Summary events={events} range={range} />}
      </div>
      <div className="flex gap-2 px-4">
        <div
          role="img"
          aria-label={`${plural(events.length, "alert")} over ${HISTORY_RANGE_TEXT[range]}, drawn by how long each one lasted. The table below has the details.`}
          className={`relative h-28 min-w-0 flex-1 touch-pan-y border-b border-line ${events.length > 0 ? "cursor-pointer" : ""}`}
          onPointerMove={(event) => setHoveredId(nearestEvent(event)?.id ?? null)}
          onPointerDown={(event) => setHoveredId(nearestEvent(event)?.id ?? null)}
          onPointerLeave={() => setHoveredId(null)}
          onClick={() => hovered && onOpen(hovered.id)}
        >
          {GRID_MINUTES.map((minutes) => (
            <span
              key={minutes}
              className="absolute inset-x-0 border-t border-grid"
              style={{ bottom: `${(minutes / SCALE_MINUTES) * 100}%` }}
            />
          ))}
          {events.length === 0 && (
            <span className="absolute inset-0 flex items-center justify-center text-muted">
              Nothing fired in {HISTORY_RANGE_TEXT[range]}
            </span>
          )}
          {events.map((event) => (
            <ResponseBar
              key={event.id}
              event={event}
              now={now}
              left={((event.firedAt - from) / span) * 100}
              isDimmed={hovered !== undefined && hovered.id !== event.id}
            />
          ))}
        </div>
        <div aria-hidden className="relative w-7 font-mono text-xs text-subtle">
          {GRID_MINUTES.map((minutes) => (
            <span
              key={minutes}
              className="absolute left-0 leading-none"
              style={{ top: `${100 - (minutes / SCALE_MINUTES) * 100}%` }}
            >
              {minutes}m
            </span>
          ))}
        </div>
      </div>
      <p className="mr-9 flex h-7 items-center justify-between px-4 font-mono text-xs text-subtle">
        <span>{formatPoint(from)}</span>
        <span className="hidden sm:inline">{formatPoint(from + span / 2)}</span>
        <span>Now</span>
      </p>
    </section>
  );
}

type ResponseBarProps = { event: AlertEvent; now: number; left: number; isDimmed: boolean };

function ResponseBar({ event, now, left, isDimmed }: ResponseBarProps) {
  const { durationMs, waitedMs } = responseOf(event, now);
  return (
    <span
      className={`skyline-bar absolute bottom-0 flex w-0.75 -translate-x-1/2 flex-col-reverse overflow-hidden rounded-t-xs transition-opacity sm:w-1.5 ${isDimmed ? "opacity-30" : ""}`}
      style={{ left: `${left}%`, height: `max(0.1875rem, ${barHeight(durationMs)}%)` }}
    >
      <span className="shrink-0 bg-down" style={{ height: `${(waitedMs / durationMs) * 100}%` }} />
      <span className="flex-1 bg-accent/35" />
    </span>
  );
}

function Summary({ events, range }: { events: AlertEvent[]; range: HistoryRange }) {
  const { total, medianMs, unacknowledged } = responseSummary(events);
  return (
    <>
      <h2 className="text-muted">
        <span className="font-medium text-ink">{plural(total, "alert")}</span> in {HISTORY_RANGE_TEXT[range]}
        {medianMs !== null && (
          <>
            , median acknowledge time <span className="font-medium text-ink">{formatElapsed(medianMs)}</span>
          </>
        )}
        {unacknowledged > 0 && `, ${unacknowledged} not acknowledged`}
      </h2>
      <span aria-hidden className="flex items-center gap-3 text-muted">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-xs bg-down" />
          Waiting
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-xs bg-accent/35" />
          Acknowledged
        </span>
      </span>
    </>
  );
}

function EventReadout({ event, rules, now }: { event: AlertEvent; rules: AlertRule[]; now: number }) {
  const { durationMs, waitedMs } = responseOf(event, now);
  const rule = rules.find((item) => item.id === event.ruleId);
  return (
    <>
      <span className="truncate font-medium text-ink">
        {rule?.name ?? "Deleted rule"}, {formatDateTime(event.firedAt)}
      </span>
      <span className="text-muted">
        {event.resolvedAt ? `Lasted ${formatElapsed(durationMs)}` : `Firing for ${formatElapsed(durationMs)}`}
        {event.acknowledgedBy ? `, acknowledged in ${formatElapsed(waitedMs)}` : ", not acknowledged"}
      </span>
    </>
  );
}
