import { ERROR_BUDGET } from "@/lib/landing";

const TICKS = 60;

export function BudgetPanel() {
  const filled = Math.round((ERROR_BUDGET.remaining / 100) * TICKS);

  return (
    <div className="flex flex-1 flex-col justify-between gap-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <p className="display text-hero">
          {ERROR_BUDGET.remaining}
          <span className="ml-2 text-title tracking-normal text-muted">% left</span>
        </p>
        <dl className="flex flex-col gap-2 text-body">
          <Figure label="Target" value={ERROR_BUDGET.slo} />
          <Figure label="Allowed" value={ERROR_BUDGET.total} />
          <Figure label="Used" value={ERROR_BUDGET.used} />
        </dl>
      </div>
      <div
        role="meter"
        aria-label="Error budget left"
        aria-valuenow={ERROR_BUDGET.remaining}
        aria-valuemin={0}
        aria-valuemax={100}
        className="flex h-20 items-end justify-between lg:h-28"
      >
        {Array.from({ length: TICKS }, (_, index) => (
          <span
            key={index}
            className={`w-0.75 rounded-xs sm:w-1.5 ${index < filled ? "h-full bg-(--sky)" : "h-2/5 bg-line-strong"}`}
          />
        ))}
      </div>
      <p className="text-body text-muted">Set an uptime target per monitor. The budget resets every month.</p>
    </div>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-8">
      <dt className="text-muted">{label}</dt>
      <dd className="font-mono text-sm">{value}</dd>
    </div>
  );
}
