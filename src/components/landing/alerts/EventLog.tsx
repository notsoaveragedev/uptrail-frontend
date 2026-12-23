import { visibleLog, type LogTone } from "@/lib/alertDemo";

const TONE_TEXT: Record<LogTone, string> = {
  plain: "text-ink",
  up: "text-up",
  down: "text-down",
  degraded: "text-degraded",
};

const COLUMNS =
  "grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 px-4 lg:grid-cols-[8rem_9rem_13rem_minmax(0,1fr)] lg:px-6";

export function EventLog({ step }: { step: number }) {
  return (
    <div className="border-t border-line bg-white font-mono text-xs">
      <div className={`${COLUMNS} hidden h-9 items-center border-b border-line text-subtle lg:grid`}>
        <span>time</span>
        <span>source</span>
        <span>event</span>
        <span>detail</span>
      </div>
      <ol className="flex h-60 flex-col divide-y divide-line overflow-hidden">
        {visibleLog(step).map((item) => (
          <li key={item.time} className={`${COLUMNS} enter h-10 shrink-0 items-center`}>
            <span className="text-subtle max-lg:truncate">{item.time}</span>
            <span className="text-muted max-lg:hidden">{item.source}</span>
            <span className={`truncate ${TONE_TEXT[item.tone]}`}>{item.event}</span>
            <span className="truncate text-muted max-lg:hidden">{item.detail}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
