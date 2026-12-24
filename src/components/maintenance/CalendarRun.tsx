import { formatTime } from "@/lib/format";
import type { Occurrence } from "@/lib/maintenance";
import type { MaintenanceWindow } from "@/types/maintenance";

export function CalendarRun({ run, onOpen }: { run: Occurrence; onOpen: (entry: MaintenanceWindow) => void }) {
  return (
    <button
      type="button"
      title={`${run.entry.title}, ${formatTime(run.start)}–${formatTime(run.end)}`}
      onClick={(event) => {
        event.stopPropagation();
        onOpen(run.entry);
      }}
      className="flex w-full min-w-0 cursor-pointer items-center gap-1.5 text-left text-xs text-ink hover:underline"
    >
      <span aria-hidden className="h-3.5 w-0.5 shrink-0 rounded-xs bg-maintenance" />
      <span className="shrink-0 font-mono text-muted">{formatTime(run.start)}</span>
      <span className="truncate">{run.entry.title}</span>
    </button>
  );
}
