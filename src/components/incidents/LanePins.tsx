import { Tooltip } from "antd";
import { formatClock, plural } from "@/lib/format";
import type { LanePin } from "@/lib/incidentLane";
import { timelineSentence } from "@/lib/incidents";
import { TimelineIcon } from "./TimelineIcon";

type LanePinsProps = {
  pins: LanePin[];
  onSelectEntry: (entryId: string) => void;
};

export function LanePins({ pins, onSelectEntry }: LanePinsProps) {
  return pins.map(({ percent, entries }) => {
    const [first] = entries;

    return (
      <Tooltip
        key={first.id}
        title={
          <ul className="flex flex-col gap-1">
            {entries.map((entry) => (
              <li key={entry.id} className="flex gap-2">
                <span className="font-mono">{formatClock(entry.at)}</span>
                {timelineSentence(entry)}
              </li>
            ))}
          </ul>
        }
      >
        <button
          type="button"
          aria-label={
            entries.length > 1
              ? `${plural(entries.length, "event")} from ${formatClock(first.at)}. Show in timeline`
              : `${timelineSentence(first)}. Show in timeline`
          }
          onClick={() => onSelectEntry(first.id)}
          className="absolute top-1/2 z-1 flex size-6 -translate-1/2 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-card font-mono text-xs text-ink transition-colors outline-none hover:border-ink focus-visible:border-accent"
          style={{ left: `${percent}%` }}
        >
          {entries.length > 1 ? entries.length : <TimelineIcon entry={first} className="size-3.5" />}
        </button>
      </Tooltip>
    );
  });
}
