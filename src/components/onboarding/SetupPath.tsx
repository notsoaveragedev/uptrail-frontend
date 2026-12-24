import type { ReactNode } from "react";
import { HourMarks } from "@/components/monitor-form/HourMarks";
import { DEFAULT_VALUES } from "@/lib/monitorForm";
import { displayUrl, formatInterval, regionCity } from "@/lib/monitors";
import {
  ONBOARDING_STEPS,
  stepState,
  type OnboardingDraft,
  type OnboardingStepKey,
  type StepState,
} from "@/lib/onboarding";
import { STATUS_HOST } from "@/lib/statusPages";
import { StatusPagePreview } from "./StatusPagePreview";

type SetupPathProps = { draft: OnboardingDraft; currentKey: OnboardingStepKey | null };

export function SetupPath({ draft, currentKey }: SetupPathProps) {
  const { organization, project, monitor, alerts, statusPage } = draft;
  const values: Record<OnboardingStepKey, { title: string; detail: string; extra?: ReactNode }> = {
    organization: { title: organization.name, detail: organization.slug && `${STATUS_HOST}/${organization.slug}` },
    project: { title: project.name, detail: project.slug && `projects/${project.slug}` },
    monitor: {
      title: monitor.name,
      detail: monitor.url && displayUrl(monitor.url),
      extra: monitor.name && <CheckSchedule intervalSec={monitor.intervalSec} />,
    },
    alerts: { title: alerts.email, detail: alerts.isSlackOn ? "hooks.slack.com" : "" },
    "status-page": {
      title: statusPage.isEnabled ? statusPage.title : "",
      detail: statusPage.isEnabled ? `${STATUS_HOST}/status/${statusPage.slug}` : "",
      extra: statusPage.isEnabled && (
        <StatusPagePreview
          title={statusPage.title}
          componentName={draft.skipped.includes("monitor") ? null : monitor.name}
        />
      ),
    },
  };

  return (
    <aside aria-label="Your setup" className="border-line bg-panel max-lg:border-t lg:border-l">
      <h2 className="px-4 pt-5 font-medium text-ink md:px-6 md:pt-6">Your setup</h2>
      <ol className="px-4 pt-5 pb-1 md:px-6">
        {ONBOARDING_STEPS.map((step, index) => (
          <PathStop
            key={step.key}
            label={step.label}
            placeholder={step.description}
            state={stepState(draft, step.key, currentKey)}
            isLast={index === ONBOARDING_STEPS.length - 1}
            {...values[step.key]}
          />
        ))}
      </ol>
    </aside>
  );
}

const NODE_STYLES: Record<StepState, string> = {
  done: "border-ink bg-ink",
  current: "border-ink bg-card",
  skipped: "border-line-strong bg-panel",
  upcoming: "border-line-strong bg-panel",
};

type PathStopProps = {
  label: string;
  placeholder: string;
  title: string;
  detail: string;
  extra?: ReactNode;
  state: StepState;
  isLast: boolean;
};

function PathStop({ label, placeholder, title, detail, extra, state, isLast }: PathStopProps) {
  const hasValue = (state === "done" || state === "current") && title !== "";
  const isPassed = state === "done" || state === "skipped";

  return (
    <li className="relative grid grid-cols-[0.625rem_minmax(0,1fr)] gap-4 pb-5">
      {!isLast && (
        <span aria-hidden className="absolute top-3 -bottom-1 left-[0.28125rem] w-px bg-line-strong">
          <span
            className={`block size-full origin-top bg-ink transition-transform duration-300 ease-out motion-reduce:transition-none ${isPassed ? "" : "scale-y-0"}`}
          />
        </span>
      )}
      <span
        aria-hidden
        className={`relative mt-1 size-2.5 rounded-xs border transition-colors duration-300 ${NODE_STYLES[state]}`}
      />
      <div className="flex min-w-0 flex-col">
        <span className="text-xs text-muted">{label}</span>
        {hasValue ? (
          <>
            <span className="truncate font-medium text-ink">{title}</span>
            {detail && <span className="truncate font-mono text-xs text-muted">{detail}</span>}
            {extra}
          </>
        ) : (
          <span className="text-muted">{state === "skipped" ? "Skipped for now" : placeholder}</span>
        )}
      </div>
    </li>
  );
}

function CheckSchedule({ intervalSec }: { intervalSec: number }) {
  return (
    <div className="mt-3 flex flex-col gap-1.5 text-xs text-muted">
      <div className="flex justify-between">
        <span>The next hour of checks</span>
        <span className="font-mono">every {formatInterval(intervalSec)}</span>
      </div>
      {DEFAULT_VALUES.regions.map((code) => (
        <div key={code} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-end gap-2">
          <span>{regionCity(code)}</span>
          <span aria-hidden className="flex h-3 border-b border-line-strong">
            <HourMarks key={intervalSec} intervalSec={intervalSec} />
          </span>
        </div>
      ))}
    </div>
  );
}
