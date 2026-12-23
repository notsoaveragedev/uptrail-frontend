import { useId } from "react";
import { DEVELOPER_POINTS } from "@/lib/landing";
import { CodePanel } from "./CodePanel";
import { RoleExplorer } from "./RoleExplorer";
import { SectionHeading } from "./SectionHeading";

const CELL = "min-w-0 px-5 py-14 sm:px-8 lg:px-16 lg:py-22 xl:px-22";

export function DeveloperSection() {
  const apiTitleId = useId();
  const rolesTitleId = useId();

  return (
    <div id="developers" className="scroll-mt-19 border-b border-line bg-panel">
      <div className="mx-auto grid max-w-360 divide-line max-lg:divide-y lg:grid-cols-2 lg:divide-x">
        <section aria-labelledby={apiTitleId} className={CELL}>
          <SectionHeading titleId={apiTitleId} title="Set up from code">
            Create monitors in CI and verify every signed webhook.
          </SectionHeading>
          <div className="mt-10 flex flex-col gap-8">
            <CodePanel />
            <dl className="flex flex-col divide-y divide-line border-y border-line">
              {DEVELOPER_POINTS.map((point) => (
                <div key={point.code} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
                  <dt className="font-mono text-xs text-ink">{point.code}</dt>
                  <dd className="text-muted">{point.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
        <section aria-labelledby={rolesTitleId} className={CELL}>
          <SectionHeading titleId={rolesTitleId} title="Control who can do what">
            Pick a role to see what it can touch. Every change is logged.
          </SectionHeading>
          <div className="mt-10">
            <RoleExplorer />
          </div>
        </section>
      </div>
    </div>
  );
}
