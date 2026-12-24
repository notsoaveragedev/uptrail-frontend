import type { MonitorFormValues, StepKey } from "@/lib/monitorForm";
import { MonitorSentence } from "./MonitorSentence";
import { TestPanel } from "./TestPanel";

type CheckPanelProps = { values: MonitorFormValues; onEdit: (step: StepKey) => void };

export function CheckPanel({ values, onEdit }: CheckPanelProps) {
  return (
    <aside aria-label="What this monitor does" className="border-line bg-panel max-xl:border-t xl:border-l">
      <div className="xl:sticky xl:top-0">
        <div className="border-b border-line p-5">
          <MonitorSentence values={values} onEdit={onEdit} />
        </div>
        <TestPanel values={values} />
      </div>
    </aside>
  );
}
