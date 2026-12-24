import type { ImportRow } from "@/lib/importMonitors";

export type RowState = "ready" | "error" | "excluded" | "imported";

type RowStripProps = { rows: ImportRow[]; stateOf: (row: ImportRow) => RowState; label: string };

const MARKS: Record<RowState, string> = {
  ready: "h-full bg-ink",
  error: "h-1/2 bg-down",
  excluded: "h-0.5 bg-line-strong",
  imported: "h-full bg-up",
};

export function RowStrip({ rows, stateOf, label }: RowStripProps) {
  return (
    <span role="img" aria-label={label} className="phase-bar flex h-6 w-full items-end gap-px">
      {rows.map((row) => (
        <span
          key={row.id}
          className={`max-w-3 min-w-px flex-1 rounded-xs transition-[height,background-color] duration-150 ${MARKS[stateOf(row)]}`}
        />
      ))}
    </span>
  );
}
