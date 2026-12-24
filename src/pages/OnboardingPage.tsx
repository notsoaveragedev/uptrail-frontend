import { Button } from "antd";
import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useFinishOnboarding } from "@/api/onboarding";
import { Logo } from "@/components/Logo";
import { AlertsStep } from "@/components/onboarding/AlertsStep";
import { DoneScreen } from "@/components/onboarding/DoneScreen";
import { MonitorStep } from "@/components/onboarding/MonitorStep";
import { OrganizationStep } from "@/components/onboarding/OrganizationStep";
import { ProjectStep } from "@/components/onboarding/ProjectStep";
import { SetupPath } from "@/components/onboarding/SetupPath";
import { StatusPageStep } from "@/components/onboarding/StatusPageStep";
import { StepBar } from "@/components/ui/StepBar";
import { useOnboardingDraft } from "@/hooks/useOnboardingDraft";
import { useToast } from "@/hooks/useToast";
import { hasOrganization, lastOrg } from "@/lib/currentOrg";
import {
  complete,
  firstInvalidStep,
  ONBOARDING_STEPS,
  skip,
  withStatusPageDefaults,
  type OnboardingDraft,
  type OnboardingStepKey,
} from "@/lib/onboarding";
import { paths } from "@/lib/paths";

const DONE = "done";

export function OnboardingPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const finish = useFinishOnboarding();
  const [searchParams, setSearchParams] = useSearchParams();
  const [draft, setDraft, clearDraft] = useOnboardingDraft();
  const [finished, setFinished] = useState<OnboardingDraft | null>(null);

  const requested = searchParams.get("step");
  const requestedIndex = ONBOARDING_STEPS.findIndex((step) => step.key === requested);
  const step = Math.min(requestedIndex >= 0 ? requestedIndex : draft.step, draft.furthest, ONBOARDING_STEPS.length - 1);
  const stepKey = ONBOARDING_STEPS[step].key;
  const isDone = finished !== null;

  useEffect(() => {
    if (!isDone && requested !== stepKey) setSearchParams({ step: stepKey }, { replace: true });
  }, [isDone, requested, stepKey, setSearchParams]);

  function update<Key extends keyof OnboardingDraft>(key: Key, value: OnboardingDraft[Key]) {
    setDraft({ ...draft, [key]: value });
  }

  function goTo(index: number, next = draft) {
    setDraft({ ...withStatusPageDefaults(next), step: index });
    setSearchParams({ step: ONBOARDING_STEPS[index].key });
  }

  function next() {
    goTo(step + 1, complete({ ...draft, step }, stepKey));
  }

  function skipStep() {
    goTo(step + 1, skip({ ...draft, step }, stepKey));
  }

  function back() {
    goTo(step - 1);
  }

  async function finishSetup() {
    const invalidKey = firstInvalidStep(draft);
    if (invalidKey) {
      const index = ONBOARDING_STEPS.findIndex((item) => item.key === invalidKey);
      toast.error(`Check the ${ONBOARDING_STEPS[index].label.toLowerCase()} step`, "Something there is missing.");
      goTo(index);
      return;
    }
    const updated = complete({ ...draft, step }, "status-page");
    try {
      await finish.mutateAsync(updated);
    } catch {
      toast.error("Couldn't finish setup", "Nothing was lost. Try again.");
      return;
    }
    clearDraft();
    setFinished(updated);
    setSearchParams({ step: DONE }, { replace: true });
  }

  function finishLater() {
    toast.info("Setup saved on this device", "Come back any time to pick up where you left off.");
    navigate(hasOrganization() ? paths.overview(lastOrg().slug) : "/");
  }

  const forms: Record<OnboardingStepKey, ReactNode> = {
    organization: (
      <OrganizationStep value={draft.organization} onChange={(value) => update("organization", value)} onNext={next} />
    ),
    project: (
      <ProjectStep value={draft.project} onChange={(value) => update("project", value)} onBack={back} onNext={next} />
    ),
    monitor: (
      <MonitorStep
        value={draft.monitor}
        onChange={(value) => update("monitor", value)}
        onBack={back}
        onSkip={skipStep}
        onNext={next}
      />
    ),
    alerts: (
      <AlertsStep
        value={draft.alerts}
        monitorName={draft.skipped.includes("monitor") ? null : draft.monitor.name}
        onChange={(value) => update("alerts", value)}
        onBack={back}
        onSkip={skipStep}
        onNext={next}
      />
    ),
    "status-page": (
      <StatusPageStep
        value={draft.statusPage}
        onChange={(value) => update("statusPage", value)}
        onBack={back}
        onFinish={finishSetup}
      />
    ),
  };

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <title>Set up Uptrail</title>
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-line bg-panel px-4 lg:px-8">
        <Link to="/" aria-label="Uptrail home" className="rounded-md">
          <Logo />
        </Link>
        {!isDone && <Button onClick={finishLater}>Finish later</Button>}
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-4 md:py-8 lg:px-8 lg:py-12">
        <div className="overflow-clip rounded-lg border border-line bg-card">
          {!isDone && (
            <StepBar
              steps={ONBOARDING_STEPS.map((item) => ({ ...item, isSkipped: draft.skipped.includes(item.key) }))}
              label="Setup steps"
              current={step}
              furthest={draft.furthest}
              onSelect={(index) => goTo(index)}
            />
          )}
          <div className="grid grid-cols-1 lg:min-h-[34rem] lg:grid-cols-[minmax(0,1fr)_24rem]">
            {finished ? <DoneScreen draft={finished} /> : forms[stepKey]}
            <SetupPath draft={finished ?? draft} currentKey={isDone ? null : stepKey} />
          </div>
        </div>
      </main>
    </div>
  );
}
