import { LuTriangleAlert } from "react-icons/lu";
import { projectLabel } from "@/lib/monitors";
import type { MaintenanceWindow } from "@/types/maintenance";

type WindowTitleProps = {
  entry: MaintenanceWindow;
  clashes: MaintenanceWindow[];
  onEdit: (entry: MaintenanceWindow) => void;
  buttonClassName?: string;
};

export function WindowTitle({ entry, clashes, onEdit, buttonClassName = "" }: WindowTitleProps) {
  return (
    <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
      <button
        type="button"
        onClick={() => onEdit(entry)}
        className={`max-w-full cursor-pointer truncate text-left font-medium text-ink outline-none hover:underline focus-visible:underline ${buttonClassName}`}
      >
        {entry.title}
      </button>
      <span className="flex max-w-full items-center gap-2 text-xs text-muted">
        <span className="shrink-0">{projectLabel(entry.project)}</span>
        {clashes.length > 0 && (
          <span className="flex min-w-0 items-center gap-1 text-degraded">
            <LuTriangleAlert aria-hidden className="size-3 shrink-0" />
            <span className="truncate">Overlaps {clashes.map(({ title }) => title).join(", ")}</span>
          </span>
        )}
      </span>
    </span>
  );
}
