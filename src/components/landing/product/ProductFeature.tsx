import { useId, useState, type KeyboardEvent } from "react";
import { Feature } from "../Feature";
import { LatencyPanel } from "../LatencyPanel";
import { BudgetPanel } from "./BudgetPanel";
import { RegionsPanel } from "./RegionsPanel";
import { ViewTab } from "./ViewTab";

const VIEWS = [
  { key: "latency", title: "Latency", body: "p50 and p95, with outages marked", Panel: LatencyPanel },
  { key: "regions", title: "Regions", body: "Rule out a bad network hop", Panel: RegionsPanel },
  { key: "slo", title: "Error budget", body: "Downtime left this month", Panel: BudgetPanel },
];

const STEP_BY_KEY: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

export function ProductFeature() {
  const id = useId();
  const [selected, setSelected] = useState(0);
  const { key, title, Panel } = VIEWS[selected];

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = STEP_BY_KEY[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (selected + step + VIEWS.length) % VIEWS.length;
    setSelected(next);
    event.currentTarget.querySelectorAll<HTMLElement>("[role=tab]")[next].focus();
  }

  return (
    <Feature
      id="product"
      title="Find the cause faster"
      subtitle="When it started, who is affected, and how much budget it cost."
      isShaded
      art={
        <div
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-${key}`}
          className="mx-auto w-full overflow-hidden rounded-lg border border-line bg-white"
        >
          <div className="flex h-12 items-center justify-between border-b border-line px-4 lg:px-5">
            <span>
              Checkout API<span className="px-2 text-subtle">/</span>
              {title}
            </span>
            <span className="text-xs text-subtle">Example data</span>
          </div>
          <div key={key} className="enter flex flex-col justify-center p-4 lg:min-h-104 lg:p-6">
            <Panel />
          </div>
        </div>
      }
    >
      <div role="tablist" aria-label="Monitor views" aria-orientation="vertical" onKeyDown={handleKeyDown}>
        {VIEWS.map((view, index) => (
          <ViewTab
            key={view.key}
            id={`${id}-${view.key}`}
            panelId={`${id}-panel`}
            title={view.title}
            body={view.body}
            isSelected={index === selected}
            onSelect={() => setSelected(index)}
          />
        ))}
      </div>
    </Feature>
  );
}
