import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "antd";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { addMonitors, monitorsQuery } from "@/api/monitors";
import { ImportProgress } from "@/components/monitor-import/ImportProgress";
import { MapColumnsStep } from "@/components/monitor-import/MapColumnsStep";
import { ImportReviewStep } from "@/components/monitor-import/ImportReviewStep";
import { UploadStep } from "@/components/monitor-import/UploadStep";
import { PageHeader } from "@/components/ui/PageHeader";
import { StepBar } from "@/components/ui/StepBar";
import { useConfirm } from "@/hooks/useConfirm";
import { useToast } from "@/hooks/useToast";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { fakeRequest } from "@/lib/fakeRequest";
import {
  autoMapColumns,
  buildRows,
  hasErrors,
  statusCodesText,
  toMonitor,
  validateRows,
  type ColumnMapping,
  type ImportField,
  type ImportRow,
  type ParsedFile,
} from "@/lib/importMonitors";
import { configFromMonitor } from "@/lib/monitorForm";
import { paths } from "@/lib/paths";
import { saveMonitorConfig } from "@/mocks/monitorFactory";
import type { Monitor } from "@/types/monitor";
import { plural } from "@/lib/format";

type Step = "upload" | "map" | "review" | "import";

const STEP_LABELS: Record<Step, string> = {
  upload: "Upload",
  map: "Map columns",
  review: "Review",
  import: "Import",
};

const NO_PROGRESS = { selectedIds: [] as string[], completed: 0, isDone: false };

export function ImportMonitorsPage() {
  const { orgSlug = "" } = useParams();
  const navigate = useNavigate();
  const [, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const toast = useToast();
  const confirm = useConfirm();
  const { data: monitors } = useQuery(monitorsQuery(orgSlug));

  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<ParsedFile | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping | null>(null);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set());
  const [progress, setProgress] = useState(NO_PROGRESS);
  const isUnmounted = useRef(false);

  const monitorsPath = paths.monitors(orgSlug);
  const errorsById = useMemo(() => validateRows(rows, monitors ?? []), [rows, monitors]);
  const steps = (
    file?.format === "json"
      ? (["upload", "review", "import"] as const)
      : (["upload", "map", "review", "import"] as const)
  ).map((key) => ({ key, label: STEP_LABELS[key] }));

  useUnsavedChangesGuard({
    isDirty: file !== null && !progress.isDone,
    title: "Leave this import?",
    description: "The file and any fixes you made will be discarded.",
  });

  useEffect(() => {
    isUnmounted.current = false;
    return () => {
      isUnmounted.current = true;
    };
  }, []);

  function handleParsed(parsed: ParsedFile) {
    const autoMapping = autoMapColumns(parsed.headers);
    setFile(parsed);
    setMapping(autoMapping);
    if (parsed.format === "json") {
      showReview(parsed, autoMapping);
    } else {
      setStep("map");
    }
  }

  function showReview(parsed: ParsedFile, columnMapping: ColumnMapping) {
    setRows(buildRows(parsed, columnMapping));
    setExcludedIds(new Set());
    setSearchParams({}, { replace: true });
    setStep("review");
  }

  function changeMapping(field: ImportField, header: string | null) {
    setMapping((current) => current && { ...current, [field]: header });
  }

  function fixCell(rowId: string, field: ImportField, value: string) {
    setRows((current) =>
      current.map((row) => (row.id === rowId ? { ...row, values: { ...row.values, [field]: value.trim() } } : row)),
    );
  }

  function toggleRows(rowIds: string[], isIncluded: boolean) {
    setExcludedIds((current) => {
      const next = new Set(current);
      rowIds.forEach((id) => (isIncluded ? next.delete(id) : next.add(id)));
      return next;
    });
  }

  function reset() {
    setFile(null);
    setMapping(null);
    setRows([]);
    setExcludedIds(new Set());
    setProgress(NO_PROGRESS);
    setSearchParams({}, { replace: true });
    setStep("upload");
  }

  async function discardFile() {
    const shouldDiscard = await confirm({
      title: "Choose another file?",
      description: "This file and any fixes you made will be discarded.",
      confirmLabel: "Discard file",
      isDanger: true,
    });
    if (shouldDiscard) reset();
  }

  async function runImport() {
    const selected = rows.filter((row) => !hasErrors(errorsById.get(row.id)) && !excludedIds.has(row.id));
    const imported: Monitor[] = [];
    setProgress({ ...NO_PROGRESS, selectedIds: selected.map((row) => row.id) });
    setStep("import");

    for (const row of selected) {
      await fakeRequest(60);
      if (isUnmounted.current) return;
      const monitor = toMonitor(row.values);
      const expectedStatus = statusCodesText(row.values.expected_status);
      saveMonitorConfig(monitor.id, { ...configFromMonitor(monitor), ...(expectedStatus && { expectedStatus }) });
      imported.push(monitor);
      setProgress((current) => ({ ...current, completed: imported.length }));
    }

    await queryClient.ensureQueryData(monitorsQuery(orgSlug));
    await addMonitors(queryClient, orgSlug, imported);
    setProgress((current) => ({ ...current, isDone: true }));
    toast.success(
      `${plural(imported.length, "monitor")} imported`,
      `From ${file?.fileName}. First checks run within a minute.`,
    );
  }

  const stepIndex = steps.findIndex((item) => item.key === step);

  return (
    <>
      <title>Import monitors · Uptrail</title>
      <div className="flex flex-col gap-4">
        <PageHeader
          title="Import monitors"
          meta={
            file
              ? `${file.fileName}, ${plural(file.records.length, "row")}`
              : "Bring monitors over from a CSV or JSON file. Nothing is created until you confirm."
          }
          actions={<Button onClick={() => navigate(monitorsPath)}>Close</Button>}
        />

        <section aria-label="Import monitors" className="overflow-clip rounded-lg border border-line bg-card">
          <StepBar steps={steps} label="Import steps" current={stepIndex} furthest={stepIndex} />

          {step === "upload" && <UploadStep onParsed={handleParsed} />}

          {step === "map" && file && mapping && (
            <MapColumnsStep
              file={file}
              mapping={mapping}
              onChange={changeMapping}
              onBack={discardFile}
              onContinue={() => showReview(file, mapping)}
            />
          )}

          {step === "review" && file && (
            <ImportReviewStep
              rows={rows}
              errorsById={errorsById}
              excludedIds={excludedIds}
              backLabel={file.format === "csv" ? "Back to mapping" : "Choose another file"}
              onFix={fixCell}
              onToggleRows={toggleRows}
              onBack={() => (file.format === "csv" ? setStep("map") : discardFile())}
              onImport={runImport}
            />
          )}

          {step === "import" && (
            <ImportProgress
              rows={rows}
              selectedIds={progress.selectedIds}
              completed={progress.completed}
              isDone={progress.isDone}
              monitorsPath={monitorsPath}
              onImportAnother={reset}
            />
          )}
        </section>
      </div>
    </>
  );
}
