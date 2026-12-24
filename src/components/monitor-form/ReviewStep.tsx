import { Button } from "antd";
import { reviewSections, type MonitorFormValues, type StepKey } from "@/lib/monitorForm";

type ReviewStepProps = { values: MonitorFormValues; onEdit: (step: StepKey) => void };

export function ReviewStep({ values, onEdit }: ReviewStepProps) {
  return (
    <div className="-mx-4 mb-[calc(-1.25rem-1px)] divide-y divide-line border-y border-line md:-mx-5">
      {reviewSections(values).map((section) => (
        <section
          key={section.step}
          aria-label={section.title}
          className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 px-4 py-3.5 md:grid-cols-[9rem_minmax(0,1fr)_auto] md:px-5"
        >
          <h3 className="font-medium text-ink">{section.title}</h3>
          <dl className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-4 gap-y-1.5 max-md:order-last max-md:col-span-2">
            {section.rows.map((row) => (
              <div key={row.label} className="contents">
                <dt className="text-muted">{row.label}</dt>
                <dd
                  className={`break-words whitespace-pre-wrap text-ink ${row.isMono ? "font-mono text-xs leading-5" : ""}`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
          <Button
            size="small"
            aria-label={`Edit ${section.title}`}
            onClick={() => onEdit(section.step)}
            className="self-start"
          >
            Edit
          </Button>
        </section>
      ))}
    </div>
  );
}
