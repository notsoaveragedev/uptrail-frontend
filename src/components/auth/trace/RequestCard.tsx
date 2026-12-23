import type { TraceField } from "@/lib/authTrace";

type RequestCardProps = { fields: TraceField[]; values: Record<string, string>; isLive: boolean };

export function RequestCard({ fields, values, isLive }: RequestCardProps) {
  return (
    <div className="trace-card" data-live={isLive}>
      <p className="border-b border-line px-3 py-2 font-mono text-xs text-ink">Request</p>
      <dl className="flex flex-col gap-1.5 px-3 py-2.5 text-xs">
        {fields.map(({ name, example }) => (
          <div key={name} className="flex items-baseline justify-between gap-3">
            <dt className="text-muted">{name}</dt>
            <dd className={`truncate font-mono ${values[name] ? "text-ink" : "text-subtle"}`}>
              {values[name] || example}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
