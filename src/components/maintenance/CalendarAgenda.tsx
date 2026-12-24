import { Button } from "antd";
import { formatDay } from "@/lib/format";
import type { Occurrence } from "@/lib/maintenance";
import type { MaintenanceWindow } from "@/types/maintenance";
import { CalendarRun } from "./CalendarRun";

type CalendarAgendaProps = {
  day: number;
  runs: Occurrence[];
  onOpen: (entry: MaintenanceWindow) => void;
  onCreate?: (day: number) => void;
};

export function CalendarAgenda({ day, runs, onOpen, onCreate }: CalendarAgendaProps) {
  return (
    <section aria-label={`Maintenance on ${formatDay(day)}`} className="flex flex-col gap-3 border-t border-line p-4">
      <h3 className="font-medium text-ink">{formatDay(day)}</h3>
      {runs.length === 0 && <p className="text-muted">Nothing planned.</p>}
      {runs.map((run) => (
        <CalendarRun key={run.entry.id + run.start} run={run} onOpen={onOpen} />
      ))}
      {onCreate && <Button onClick={() => onCreate(day)}>Schedule on this day</Button>}
    </section>
  );
}
