import { type PointerEvent, useState } from "react";
import { DAY_MS } from "@/lib/dates";
import { formatClock, formatDateTime, formatTime, plural } from "@/lib/format";
import { CHECK_STATUS_LABELS } from "@/lib/logs";
import { STATUS_FILL } from "@/lib/status";
import type { CheckStatus, LogsBucket, TimeWindow } from "@/types/logs";

const STACK: CheckStatus[] = ["up", "degraded", "down"];
const STACK_FILL = { ...STATUS_FILL, up: "bg-up/35" };
const MIN_ZOOM_MS = 60_000;
const CLOCK_SPAN_MS = 30 * 60_000;

type LogsTimelineProps = {
  buckets: LogsBucket[];
  isZoomed: boolean;
  onZoom: (timeWindow: TimeWindow | null) => void;
};

function bucketTotal({ counts }: LogsBucket) {
  return counts.up + counts.degraded + counts.down;
}

function timeFormatter(span: number) {
  if (span >= DAY_MS) return formatDateTime;
  return span <= CLOCK_SPAN_MS ? formatClock : formatTime;
}

export function LogsTimeline({ buckets, isZoomed, onZoom }: LogsTimelineProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const max = Math.max(1, ...buckets.map(bucketTotal));
  const from = buckets[0].from;
  const to = buckets[buckets.length - 1].to;
  const canZoom = to - from > MIN_ZOOM_MS;
  const formatPoint = timeFormatter(to - from);

  const first = hovered === null ? null : Math.min(hovered, dragStart ?? hovered);
  const last = hovered === null ? null : Math.max(hovered, dragStart ?? hovered);
  const selected = first === null || last === null ? [] : buckets.slice(first, last + 1);

  function indexAt(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - box.left) / box.width) * buckets.length);
    return Math.max(0, Math.min(buckets.length - 1, index));
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!canZoom || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setHovered(indexAt(event));
    setDragStart(indexAt(event));
  }

  function endDrag() {
    if (dragStart === null) return;
    reset();
    onZoom({ from: selected[0].from, to: selected[selected.length - 1].to });
  }

  function reset() {
    setHovered(null);
    setDragStart(null);
  }

  return (
    <div className="flex min-w-0 flex-col bg-card">
      <div className="flex h-9 items-center justify-between gap-3 px-4 text-xs">
        {selected.length > 0 ? (
          <BucketReadout buckets={selected} formatPoint={formatPoint} />
        ) : (
          <>
            <h2 className="font-medium text-muted">Checks over time</h2>
            {isZoomed ? (
              <button
                type="button"
                onClick={() => onZoom(null)}
                className="cursor-pointer font-medium text-accent hover:text-accent-hover"
              >
                Reset zoom
              </button>
            ) : (
              <span className="text-subtle">Drag to zoom in</span>
            )}
          </>
        )}
      </div>
      <div
        role="img"
        aria-label={`Checks over time, ${formatPoint(from)} to ${formatPoint(to)}`}
        className={`grid-lines mx-4 flex h-16 touch-pan-y items-end border-b border-line select-none ${canZoom ? "cursor-crosshair" : ""}`}
        onPointerDown={startDrag}
        onPointerMove={(event) => setHovered(indexAt(event))}
        onPointerUp={endDrag}
        onPointerCancel={reset}
        onPointerLeave={reset}
      >
        {buckets.map((bucket, index) => (
          <TimelineBar
            key={bucket.from}
            bucket={bucket}
            max={max}
            isDimmed={first !== null && last !== null && (index < first || index > last)}
          />
        ))}
      </div>
      <p className="flex h-7 items-center justify-between px-4 font-mono text-xs text-subtle">
        <span>{formatPoint(from)}</span>
        <span className="hidden sm:inline">{formatPoint((from + to) / 2)}</span>
        <span>{formatPoint(to)}</span>
      </p>
    </div>
  );
}

function TimelineBar({ bucket, max, isDimmed }: { bucket: LogsBucket; max: number; isDimmed: boolean }) {
  return (
    <span className={`flex h-full min-w-0 flex-1 items-end px-px transition-opacity ${isDimmed ? "opacity-30" : ""}`}>
      <span
        className="skyline-bar flex w-full flex-col overflow-hidden rounded-t-xs"
        style={{ height: `${(bucketTotal(bucket) / max) * 100}%` }}
      >
        {STACK.filter((status) => bucket.counts[status] > 0).map((status) => (
          <span
            key={status}
            className={`min-h-0.5 basis-0 ${STACK_FILL[status]}`}
            style={{ flexGrow: bucket.counts[status] }}
          />
        ))}
      </span>
    </span>
  );
}

type BucketReadoutProps = { buckets: LogsBucket[]; formatPoint: (timestamp: number) => string };

function BucketReadout({ buckets, formatPoint }: BucketReadoutProps) {
  const total = buckets.reduce((sum, bucket) => sum + bucketTotal(bucket), 0);
  const problems = (["down", "degraded"] as const).map((status) => ({
    status,
    count: buckets.reduce((sum, bucket) => sum + bucket.counts[status], 0),
  }));

  return (
    <>
      <span className="truncate font-mono text-ink">
        {formatPoint(buckets[0].from)} – {formatPoint(buckets[buckets.length - 1].to)}
      </span>
      <span className="flex shrink-0 items-center gap-3 text-muted">
        {problems.map(
          ({ status, count }) =>
            count > 0 && (
              <span key={status} className="flex items-center gap-1.5">
                <span aria-hidden className={`size-2 rounded-xs ${STATUS_FILL[status]}`} />
                {count.toLocaleString()} {CHECK_STATUS_LABELS[status].toLowerCase()}
              </span>
            ),
        )}
        <span>{plural(total, "check")}</span>
      </span>
    </>
  );
}
