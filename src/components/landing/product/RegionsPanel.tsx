import { StatusIcon } from "@/components/monitors/StatusIcon";
import { REGION_CHECKS } from "@/lib/landing";
import { TallTrail } from "./TallTrail";

export function RegionsPanel() {
  return (
    <div className="flex flex-1 flex-col">
      <ul className="flex flex-1 flex-col divide-y divide-line">
        {REGION_CHECKS.map((region) => (
          <li key={region.code} className="flex flex-1 items-center gap-4 py-4 sm:gap-8">
            <span className="w-20 shrink-0 sm:w-32">
              <span className="block text-body">{region.city}</span>
              <span className="font-mono text-xs text-subtle">{region.code}</span>
            </span>
            <TallTrail checks={region.checks} className="h-10 min-w-0 flex-1 justify-between sm:h-16" />
            <span className="w-14 shrink-0 text-right font-mono text-sm sm:w-24">{region.latency}</span>
          </li>
        ))}
      </ul>
      <p className="flex items-start gap-2.5 border-t border-line pt-5 text-body text-muted">
        <StatusIcon status="up" className="mt-1 size-4.5" />
        Frankfurt failed once at 14:01. No other region agreed, so nobody was paged.
      </p>
    </div>
  );
}
