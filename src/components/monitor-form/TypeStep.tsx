import { MONITOR_TYPES, type MonitorFieldProps } from "@/lib/monitorForm";

export function TypeStep({ values, onChange }: MonitorFieldProps) {
  return (
    <fieldset className="-mx-4 mb-[calc(-1.25rem-1px)] divide-y divide-line border-y border-line md:-mx-5">
      <legend className="sr-only">Monitor type</legend>
      {MONITOR_TYPES.map(({ value, label, description, example, icon: Icon }) => {
        const isSelected = values.type === value;
        return (
          <label
            key={value}
            className={`flex cursor-pointer items-center gap-4 px-4 py-3.5 transition-colors has-focus-visible:shadow-[inset_0_0_0_2px_var(--accent)] md:px-5 ${isSelected ? "bg-hover" : "hover:bg-hover/50"}`}
          >
            <input
              type="radio"
              name="monitor-type"
              value={value}
              checked={isSelected}
              onChange={() => onChange({ type: value })}
              className="sr-only"
            />
            <span
              aria-hidden
              className={`grid size-4 shrink-0 place-items-center rounded-full border ${isSelected ? "border-ink" : "border-line-strong"}`}
            >
              {isSelected && <span className="size-2 rounded-full bg-ink" />}
            </span>
            <Icon aria-hidden className={`size-4.5 shrink-0 ${isSelected ? "text-ink" : "text-muted"}`} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-medium text-ink">{label}</span>
              <span className="text-xs text-muted">{description}</span>
            </span>
            <span className="shrink-0 font-mono text-xs text-muted max-sm:hidden">{example}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
