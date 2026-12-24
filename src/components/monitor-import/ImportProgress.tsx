import { Button } from "antd";
import { useNavigate } from "react-router";
import { plural } from "@/lib/format";
import type { ImportRow } from "@/lib/importMonitors";
import { RowStrip, type RowState } from "./RowStrip";

type ImportProgressProps = {
  rows: ImportRow[];
  selectedIds: string[];
  completed: number;
  isDone: boolean;
  monitorsPath: string;
  onImportAnother: () => void;
};

export function ImportProgress({
  rows,
  selectedIds,
  completed,
  isDone,
  monitorsPath,
  onImportAnother,
}: ImportProgressProps) {
  const navigate = useNavigate();
  const importedIds = new Set(selectedIds.slice(0, completed));
  const currentName = rows.find((row) => row.id === selectedIds[completed])?.values.name;
  const skipped = rows.length - selectedIds.length;

  function stateOf(row: ImportRow): RowState {
    if (importedIds.has(row.id)) return "imported";
    return selectedIds.includes(row.id) ? "ready" : "excluded";
  }

  return (
    <div className="flex flex-col gap-6 px-4 py-10 md:px-5">
      <div role="status" className="flex flex-col gap-1">
        <h2 className="display text-title">
          {isDone ? `${plural(completed, "monitor")} imported` : `Importing ${completed} of ${selectedIds.length}`}
        </h2>
        <p className="truncate text-muted">
          {isDone
            ? `Their first checks run within a minute.${skipped > 0 ? ` ${plural(skipped, "row")} skipped.` : ""}`
            : (currentName ?? "Finishing up")}
        </p>
      </div>
      <RowStrip rows={rows} stateOf={stateOf} label={`${completed} of ${selectedIds.length} monitors imported`} />
      <div className={`flex flex-wrap gap-2 ${isDone ? "" : "invisible"}`}>
        <Button type="primary" onClick={() => navigate(monitorsPath)}>
          View monitors
        </Button>
        <Button onClick={onImportAnother}>Import another file</Button>
      </div>
    </div>
  );
}
