import { useQueryClient } from "@tanstack/react-query";
import { Button } from "antd";
import { useEffect, useEffectEvent, useRef, useState, type SubmitEvent } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { syncMonitorRule } from "@/api/alerts";
import { addMonitors, monitorsQuery } from "@/api/monitors";
import { CheckPanel } from "@/components/monitor-form/CheckPanel";
import { ReviewStep } from "@/components/monitor-form/ReviewStep";
import { StepFields } from "@/components/monitor-form/StepFields";
import { WizardFooter } from "@/components/monitor-form/WizardFooter";
import { PageHeader } from "@/components/ui/PageHeader";
import { StepBar } from "@/components/ui/StepBar";
import { useMonitorDraft } from "@/hooks/useMonitorDraft";
import { useMonitorForm } from "@/hooks/useMonitorForm";
import { useToast } from "@/hooks/useToast";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { focusFirstError } from "@/lib/dom";
import { formatTime } from "@/lib/format";
import { hasBlankSecrets, readDraft } from "@/lib/monitorDraft";
import { DEFAULT_VALUES, isSameForm, STEPS, type StepKey } from "@/lib/monitorForm";
import { formatInterval } from "@/lib/monitors";
import { paths } from "@/lib/paths";
import { createdMonitor } from "@/mocks/monitorFactory";

export function NewMonitorPage() {
  const { orgSlug = "" } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [startValues] = useState(() => ({
    ...DEFAULT_VALUES,
    project: searchParams.get("project") ?? DEFAULT_VALUES.project,
  }));
  const [restoredDraft] = useState(() => readDraft(orgSlug));
  const { values, errors, update, validate, reset } = useMonitorForm(restoredDraft?.values ?? startValues);
  const [step, setStep] = useState(restoredDraft?.step ?? 0);
  const [furthest, setFurthest] = useState(restoredDraft?.step ?? 0);
  const [isCreating, setIsCreating] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasMovedRef = useRef(false);
  const hasAnnouncedDraftRef = useRef(false);

  const isDirty = !isSameForm(values, startValues);
  const draft = useMonitorDraft({ orgSlug, values, step, isDirty, initialSavedAt: restoredDraft?.savedAt ?? null });
  const monitorsPath = paths.monitors(orgSlug);
  const { allowLeave } = useUnsavedChangesGuard({
    isDirty,
    title: "Leave the new monitor?",
    description: "Your draft stays saved on this device, so you can finish it later.",
  });

  useEffect(() => {
    if (!hasMovedRef.current) return;
    headingRef.current?.focus();
  }, [step]);

  const announceDraft = useEffectEvent(() => {
    const detail = hasBlankSecrets(values)
      ? "Secret header values aren't saved in drafts, so enter them again."
      : "Picked up where you left off.";
    toast.info("Draft restored", detail, { label: "Discard draft", onClick: discardDraft });
  });

  useEffect(() => {
    if (!restoredDraft || hasAnnouncedDraftRef.current) return;
    hasAnnouncedDraftRef.current = true;
    announceDraft();
  }, [restoredDraft]);

  function discardDraft() {
    draft.clear();
    reset(startValues);
    moveTo(0);
    setFurthest(0);
    toast.success("Draft discarded", "Starting a new monitor from scratch.");
  }

  function moveTo(index: number) {
    hasMovedRef.current = true;
    setStep(index);
    setFurthest((current) => Math.max(current, index));
  }

  function goToStep(index: number) {
    if (index <= step) return moveTo(index);
    const invalidStep = validate(STEPS.slice(step, index).map((item) => item.key));
    const target = invalidStep ? STEPS.findIndex((item) => item.key === invalidStep) : index;
    moveTo(target);
    if (invalidStep) focusFirstError();
  }

  function editStep(key: StepKey) {
    goToStep(STEPS.findIndex((item) => item.key === key));
  }

  function next(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === STEPS.length - 1) return createMonitor();
    goToStep(step + 1);
  }

  async function createMonitor() {
    const invalidStep = validate(STEPS.map((item) => item.key));
    if (invalidStep) {
      moveTo(STEPS.findIndex((item) => item.key === invalidStep));
      return focusFirstError();
    }

    setIsCreating(true);
    await queryClient.ensureQueryData(monitorsQuery(orgSlug));
    const monitor = createdMonitor(values);
    await addMonitors(queryClient, orgSlug, [monitor]);
    if (values.createAlertRule) syncMonitorRule(queryClient, orgSlug, monitor, values);
    draft.clear();
    allowLeave();
    toast.success(
      "Monitor created",
      `${values.name.trim()} checks every ${formatInterval(values.intervalSec)} from ${values.regions.join(", ")}.`,
    );
    navigate(monitorsPath);
  }

  function saveDraft() {
    draft.save();
    toast.success("Draft saved", "Your progress is saved on this device.");
  }

  const current = STEPS[step];

  return (
    <>
      <title>New monitor · Uptrail</title>
      <div className="flex flex-col gap-4">
        <PageHeader
          title="New monitor"
          meta={
            <span role="status">
              {draft.savedAt ? `Draft saved at ${formatTime(draft.savedAt)}` : "Your draft saves as you go."}
            </span>
          }
          actions={<Button onClick={() => navigate(monitorsPath)}>Close</Button>}
        />
        <div className="overflow-clip rounded-lg border border-line bg-card">
          <StepBar steps={STEPS} label="Wizard steps" current={step} furthest={furthest} onSelect={goToStep} />
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_24rem]">
            <form noValidate onSubmit={next} className="flex min-w-0 flex-col">
              <div className="flex flex-1 flex-col gap-5 px-4 py-5 md:px-5">
                <h2 ref={headingRef} tabIndex={-1} className="text-md font-medium outline-none">
                  {current.description}
                </h2>
                {current.key === "review" ? (
                  <ReviewStep values={values} onEdit={editStep} />
                ) : (
                  <StepFields step={current.key} values={values} errors={errors} onChange={update} />
                )}
              </div>
              <WizardFooter
                step={step}
                isCreating={isCreating}
                onBack={() => moveTo(step - 1)}
                onSaveDraft={saveDraft}
              />
            </form>
            <CheckPanel values={values} onEdit={editStep} />
          </div>
        </div>
      </div>
    </>
  );
}
