import { useRef, type ComponentType } from "react";
import { useInView } from "@/hooks/useInView";
import { REGIONS } from "@/lib/outage";
import { PLAN_LIMITS } from "@/lib/plans";
import "./facts.css";
import { IntervalArt } from "./IntervalArt";
import { MonitorsArt } from "./MonitorsArt";
import { RegionsArt } from "./RegionsArt";
import { RollingNumber } from "./RollingNumber";

const FACTS: { value: string; label: string; Art: ComponentType }[] = [
  { value: String(REGIONS.length), label: "regions run every check", Art: RegionsArt },
  { value: `${PLAN_LIMITS.pro.minIntervalSec}s`, label: "between checks on Pro", Art: IntervalArt },
  { value: String(PLAN_LIMITS.free.monitors), label: "monitors on the free plan", Art: MonitorsArt },
];

export function FactsRow() {
  const ref = useRef<HTMLDListElement>(null);
  const isShown = useInView(ref);

  return (
    <section aria-label="Uptrail in numbers" className="border-b border-line">
      <dl ref={ref} className="mx-auto grid max-w-360 divide-line max-lg:divide-y lg:grid-cols-3 lg:divide-x">
        {FACTS.map(({ value, label, Art }) => (
          <div key={label} className="flex flex-col px-5 py-8 sm:px-8 lg:px-10 lg:py-10 lg:first:pl-16 xl:first:pl-22">
            <dt className="order-2 mt-1 text-body text-muted">{label}</dt>
            <dd className="display text-headline lg:text-hero">
              <RollingNumber value={value} isShown={isShown} />
            </dd>
            <dd aria-hidden className="order-3 mt-7 h-24">
              <Art />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
