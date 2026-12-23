import { Fragment, type ReactNode } from "react";
import { ExpressionText } from "@/components/alerts/ExpressionText";
import { describeExpression } from "@/lib/alertExpression/describe";
import { holdText } from "@/lib/alerts";
import type { AlertChannel, ExpressionNode } from "@/types/alerts";
import { focusField, type RuleDraft } from "./ruleFormUtils";

export type SentenceTargets = Record<"condition" | "hold" | "monitors" | "channels" | "escalation", string>;

type RuleSentenceProps = {
  draft: RuleDraft;
  ast: ExpressionNode | null;
  monitorNames: string[];
  projectName: string;
  channels: AlertChannel[];
  targets: SentenceTargets;
};

function joinNames(names: string[]) {
  if (names.length < 3) return names.join(" and ");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

function monitorsText(draft: RuleDraft, monitorNames: string[], projectName: string) {
  if (draft.monitorIds.length === 0) return `any ${projectName} monitor`;
  return monitorNames.length > 3 ? `any of ${monitorNames.length} monitors` : joinNames(monitorNames);
}

export function RuleSentence({ draft, ast, monitorNames, projectName, channels, targets }: RuleSentenceProps) {
  const channelNames = (ids: string[]) => {
    const names = channels.filter((channel) => ids.includes(channel.id)).map((channel) => channel.name);
    return joinNames(names) || (ids.length > 0 ? "…" : "");
  };
  const conditionText = ast && describeExpression(ast);

  return (
    <p className="max-w-4xl px-5 pt-5 pb-4 text-body text-muted">
      When{" "}
      <Phrase
        target={targets.condition}
        text={ast ? (conditionText ?? draft.expression) : ""}
        missing="an unfinished condition is true"
      >
        {conditionText ?? <ExpressionText expression={draft.expression} />}
      </Phrase>{" "}
      {draft.forSeconds > 0 && "for "}
      <Phrase
        target={targets.hold}
        text={draft.forSeconds === 0 ? "even for one check" : holdText(draft.forSeconds)}
      />{" "}
      on <Phrase target={targets.monitors} text={monitorsText(draft, monitorNames, projectName)} />, alert{" "}
      <Phrase target={targets.channels} text={channelNames(draft.channelIds)} missing="pick a channel" />.
      {draft.escalation.map((step, index) => (
        <Fragment key={step.id}>
          {" "}
          {index === 0 ? "If nobody acknowledges within" : "After"}{" "}
          <Phrase target={targets.escalation} text={`${step.afterMinutes}m`} />, alert{" "}
          <Phrase target={targets.escalation} text={channelNames(step.channelIds)} missing="pick a channel" />
          {index > 0 && " too"}.
        </Fragment>
      ))}
    </p>
  );
}

type PhraseProps = { target: string; text: string; missing?: string; children?: ReactNode };

function Phrase({ target, text, missing, children }: PhraseProps) {
  const isMissing = text === "";
  return (
    <a
      key={isMissing ? missing : text}
      href={`#${target}`}
      onClick={(event) => {
        event.preventDefault();
        focusField(target);
      }}
      className={`animate-[flash_1.2s_ease-out] rounded-xs font-medium underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-current ${
        isMissing ? "text-degraded hover:text-degraded" : "text-ink hover:text-ink"
      }`}
    >
      {isMissing ? missing : (children ?? text)}
    </a>
  );
}
