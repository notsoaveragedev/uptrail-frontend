const HISTORY_DAYS = 45;

export function StatusPagePreview({ title, componentName }: { title: string; componentName: string | null }) {
  return (
    <div
      role="img"
      aria-label={`Preview of ${title}`}
      data-theme="light"
      className="mt-3 divide-y divide-line rounded-lg border border-line bg-card text-xs text-ink"
    >
      <p className="truncate px-3 py-2.5 font-medium">{title}</p>
      <p className="px-3 py-2.5 font-medium text-up">All systems operational</p>
      {componentName ? (
        <div className="flex flex-col gap-1.5 px-3 py-2.5">
          <span className="truncate">{componentName}</span>
          <span className="flex h-4 gap-px">
            {Array.from({ length: HISTORY_DAYS }, (_, day) => (
              <span
                key={day}
                className={`flex-1 rounded-xs ${day === HISTORY_DAYS - 1 ? "skyline-bar bg-up" : "bg-line"}`}
              />
            ))}
          </span>
          <span className="flex justify-between text-muted">
            <span>History fills in daily</span>
            <span>Today</span>
          </span>
        </div>
      ) : (
        <p className="px-3 py-2.5 text-muted">Monitors you add will show up here.</p>
      )}
    </div>
  );
}
