import { planGains, type PlanGain } from "@/lib/billing";
import type { OrgBilling } from "@/types/billing";

export function PlanGains({ billing }: { billing: OrgBilling }) {
  const isPro = billing.plan === "pro";

  return (
    <section aria-label="What changes on Pro" className="border-b border-line">
      <dl className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-4">
        {planGains(billing).map((gain) => (
          <GainCell key={gain.label} gain={gain} isPro={isPro} />
        ))}
      </dl>
      <p className="border-t border-line px-4 py-3 text-xs text-muted md:px-5">
        Pro also includes <span className="text-ink">custom roles</span>, the{" "}
        <span className="text-ink">audit log</span> and your <span className="text-ink">own status page domain</span>.
      </p>
    </section>
  );
}

function GainCell({ gain, isPro }: { gain: PlanGain; isPro: boolean }) {
  return (
    <div className="flex flex-col bg-card p-4 md:p-5">
      <dt className="text-xs font-medium text-muted">{gain.label}</dt>
      <dd className="flex flex-1 flex-col">
        <span className="mt-1 flex flex-wrap items-baseline gap-x-2">
          {!isPro && (
            <>
              <span className="text-muted">{gain.free}</span>
              <span aria-hidden className="text-subtle">
                →
              </span>
              <span className="sr-only">on Free, on Pro</span>
            </>
          )}
          <span className="display text-title text-ink">{gain.pro}</span>
        </span>
        <span aria-hidden className="phase-bar relative mt-4 block h-2.5 rounded-xs bg-accent-soft">
          <span
            className="absolute inset-y-0 left-0 rounded-xs bg-ink transition-[width] duration-700 ease-out"
            style={{ width: `${isPro ? 100 : gain.freePercent}%` }}
          />
          {gain.usedPercent !== null && (
            <span
              className="absolute -inset-y-1 w-0.5 -translate-x-full bg-accent"
              style={{ left: `${gain.usedPercent}%` }}
            />
          )}
        </span>
        <span className="mt-3 text-xs text-muted">{gain.note}</span>
      </dd>
    </div>
  );
}
