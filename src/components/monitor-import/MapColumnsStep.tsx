import { Button } from "antd";
import { useId } from "react";
import { LuArrowLeft } from "react-icons/lu";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { plural } from "@/lib/format";
import {
  IMPORT_FIELDS,
  missingRequiredFields,
  type ColumnMapping,
  type ImportField,
  type ParsedFile,
} from "@/lib/importMonitors";
import { StepFooter } from "./StepFooter";

const SKIP = "__skip__";

const MAP_GRID =
  "grid grid-cols-2 items-center gap-x-6 gap-y-2 px-4 md:grid-cols-[12rem_minmax(0,20rem)_minmax(0,1fr)] md:px-5";

type MapColumnsStepProps = {
  file: ParsedFile;
  mapping: ColumnMapping;
  onChange: (field: ImportField, header: string | null) => void;
  onBack: () => void;
  onContinue: () => void;
};

export function MapColumnsStep({ file, mapping, onChange, onBack, onContinue }: MapColumnsStepProps) {
  const idPrefix = useId();
  const missing = missingRequiredFields(mapping);
  const firstRecord = file.records[0] ?? {};
  const headerOptions = [
    { value: SKIP, label: <span className="text-muted">Don't import</span> },
    ...file.headers.map((header) => ({ value: header, label: <span className="font-mono text-xs">{header}</span> })),
  ];

  return (
    <>
      <p className="border-b border-line px-4 py-4 text-muted md:px-5">
        We matched the columns we recognised. Check each one, then review{" "}
        <span className="text-ink">{plural(file.records.length, "row")}</span>.
      </p>
      <div
        aria-hidden
        className={`${MAP_GRID} border-b border-line bg-panel py-2 text-xs font-medium text-muted max-md:hidden`}
      >
        <span>Uptrail field</span>
        <span>Column in your file</span>
        <span>First row</span>
      </div>
      <ul className="divide-y divide-line">
        {IMPORT_FIELDS.map((field) => {
          const header = mapping[field.key];
          const isMissing = field.isRequired && !header;
          const labelId = `${idPrefix}-${field.key}`;
          return (
            <li key={field.key} className={`${MAP_GRID} py-2`}>
              <span id={labelId} className="font-medium text-ink">
                {field.label}
                {field.isRequired && <span className="ml-2 text-xs font-normal text-muted">Required</span>}
              </span>
              <span className="max-md:order-last max-md:col-span-2">
                <CustomSelect
                  size="middle"
                  aria-labelledby={labelId}
                  value={header ?? SKIP}
                  options={headerOptions}
                  error={isMissing ? `Map a column to ${field.label}` : null}
                  onChange={(value) => onChange(field.key, value === SKIP ? null : value)}
                />
              </span>
              <span className="truncate font-mono text-xs text-muted max-md:text-right">
                {(header && firstRecord[header]) || "—"}
              </span>
            </li>
          );
        })}
      </ul>

      <StepFooter
        start={
          <Button type="text" icon={<LuArrowLeft />} onClick={onBack}>
            Choose another file
          </Button>
        }
      >
        {missing.length > 0 && (
          <span className="text-xs text-degraded">
            Map {missing.map((field) => field.label).join(" and ")} to continue
          </span>
        )}
        <Button type="primary" disabled={missing.length > 0} onClick={onContinue}>
          Review rows
        </Button>
      </StepFooter>
    </>
  );
}
