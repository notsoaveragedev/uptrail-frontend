import { Button } from "antd";
import { useState } from "react";
import { useNow } from "@/hooks/useNow";
import { formatSpan, incidentDurationMs, isIncidentOpen, POSTMORTEM_TEMPLATE } from "@/lib/incidents";
import type { Incident } from "@/types/incident";
import { ResolveIncidentModal } from "./ResolveIncidentModal";
import type { ComposerPreset } from "./UpdateComposer";
import { useIncidentActions } from "./useIncidentActions";

type NextActionProps = {
  incident: Incident;
  onCompose: (preset: ComposerPreset) => void;
};

type Step = { key: string; sentence: string; actionLabel: string; onAction: () => void };

export function NextAction({ incident, onCompose }: NextActionProps) {
  const actions = useIncidentActions();
  const [isResolveOpen, setIsResolveOpen] = useState(false);
  const step = nextStep();

  function nextStep(): Step {
    switch (incident.status) {
      case "investigating":
        return incident.acknowledgedAt
          ? {
              key: "identify",
              sentence: "The cause is not found yet.",
              actionLabel: "Mark identified",
              onAction: () => onCompose({ status: "identified" }),
            }
          : {
              key: "acknowledge",
              sentence: "Nobody has acknowledged this.",
              actionLabel: "Acknowledge",
              onAction: () => actions.acknowledge(incident),
            };
      case "identified":
        return {
          key: "monitor",
          sentence: "A fix is in progress.",
          actionLabel: "Start monitoring",
          onAction: () => onCompose({ status: "monitoring" }),
        };
      case "monitoring":
        return {
          key: "resolve",
          sentence: "Watching for it to come back.",
          actionLabel: "Resolve",
          onAction: () => setIsResolveOpen(true),
        };
      case "resolved":
        return {
          key: "postmortem",
          sentence: `Resolved in ${formatSpan(incidentDurationMs(incident, incident.startedAt))}.`,
          actionLabel: "Write postmortem",
          onAction: () => onCompose({ status: "resolved", message: POSTMORTEM_TEMPLATE }),
        };
    }
  }

  return (
    <section
      aria-label="Next step"
      className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3.5"
    >
      <p key={step.key} className="animate-appear text-md text-ink">
        {step.sentence}
        {isIncidentOpen(incident) && <OpenFor since={incident.startedAt} />}
      </p>
      <div className="flex gap-2 max-sm:w-full max-sm:[&>*]:flex-1">
        {incident.status === "resolved" && <Button onClick={() => actions.reopen(incident)}>Reopen</Button>}
        {isIncidentOpen(incident) && incident.status !== "monitoring" && (
          <Button onClick={() => setIsResolveOpen(true)}>Resolve</Button>
        )}
        <Button type="primary" onClick={step.onAction}>
          {step.actionLabel}
        </Button>
      </div>
      <ResolveIncidentModal incident={incident} open={isResolveOpen} onClose={() => setIsResolveOpen(false)} />
    </section>
  );
}

function OpenFor({ since }: { since: number }) {
  const now = useNow();
  return (
    <span className="ml-2 text-sm whitespace-nowrap text-muted">
      Open for <span className="font-mono text-ink">{formatSpan(now - since)}</span>
    </span>
  );
}
