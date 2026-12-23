import { useRef } from "react";
import { useElementSize } from "@/hooks/useElementSize";
import {
  ACKNOWLEDGED_STEP,
  DEMO_REGIONS,
  ESCALATED_STEP,
  HOLD_STEP,
  INCIDENT_STEP,
  isRegionDown,
  RESOLVED_STEP,
} from "@/lib/alertDemo";
import { QUORUM, RULE_SECONDS } from "@/lib/outage";
import { Pill } from "../Pill";
import { Wire } from "../Wire";
import { NodeRow } from "./NodeRow";
import { PipelineNode } from "./PipelineNode";

const SCHEDULER = { x: 2, y: 50, width: 17 };
const WORKERS = [
  { x: 26, y: 18, width: 18 },
  { x: 26, y: 50, width: 18 },
  { x: 26, y: 82, width: 18 },
];
const QUORUM_NODE = { x: 51, y: 50, width: 16 };
const RULE = { x: 74, y: 25, width: 24 };
const INCIDENT = { x: 74, y: 71, width: 24 };

export function PipelineDiagram({ step }: { step: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(ref);
  const isResolved = step === RESOLVED_STEP;
  const votes = DEMO_REGIONS.filter((region) => isRegionDown(region, step));
  const hasQuorum = votes.length >= QUORUM;
  const isOpen = step >= INCIDENT_STEP;

  function route(from: typeof SCHEDULER, to: typeof SCHEDULER) {
    const startX = ((from.x + from.width) / 100) * width;
    const endX = (to.x / 100) * width;
    const middle = Math.round((startX + endX) / 2);
    return `M${startX} ${(from.y / 100) * height}H${middle}V${(to.y / 100) * height}H${endX}`;
  }

  const incidentX = ((RULE.x + RULE.width / 2) / 100) * width;

  return (
    <div ref={ref} className="pipeline-stage grid-lines">
      <svg aria-hidden className="absolute inset-0 hidden size-full lg:block">
        {WORKERS.map((worker, index) => (
          <Wire key={index} d={route(SCHEDULER, worker)} tone="sky" delayMs={index * 180} />
        ))}
        {DEMO_REGIONS.map((region, index) => (
          <Wire
            key={region.code}
            d={route(WORKERS[index], QUORUM_NODE)}
            tone={isRegionDown(region, step) ? "down" : "up"}
            delayMs={700 + index * 180}
          />
        ))}
        <Wire d={route(QUORUM_NODE, RULE)} tone={hasQuorum ? "degraded" : "idle"} />
        <Wire
          d={`M${incidentX} ${(RULE.y / 100) * height}V${(INCIDENT.y / 100) * height}`}
          tone={isResolved ? "up" : isOpen ? "down" : "idle"}
        />
      </svg>

      <PipelineNode title="scheduler" tone="active" position={SCHEDULER} isWide>
        <NodeRow label="every">30s</NodeRow>
        <NodeRow label="job">chk_81f2</NodeRow>
        <NodeRow label="GET">/health</NodeRow>
      </PipelineNode>

      {DEMO_REGIONS.map((region, index) => {
        const isDown = isRegionDown(region, step);
        return (
          <PipelineNode
            key={region.code}
            title={`worker.${region.code.toLowerCase()}`}
            tone={isDown ? "down" : "up"}
            position={WORKERS[index]}
          >
            <NodeRow label={region.city}>{region.ms} ms</NodeRow>
            <NodeRow label="status">
              <span key={String(isDown)} className="enter inline-block">
                <Pill tone={isDown ? "down" : "up"}>{isDown ? "503" : "200"}</Pill>
              </span>
            </NodeRow>
          </PipelineNode>
        );
      })}

      <PipelineNode title="quorum" tone={hasQuorum ? "degraded" : "plain"} position={QUORUM_NODE}>
        <NodeRow label="need">
          {QUORUM} of {DEMO_REGIONS.length}
        </NodeRow>
        <NodeRow label="failing">{votes.length}</NodeRow>
        <span aria-hidden className="mt-1 grid grid-cols-3 gap-1">
          {DEMO_REGIONS.map((region, index) => (
            <span
              key={region.code}
              className={`h-1.5 rounded-xs transition-colors duration-300 ${index < votes.length ? "bg-down" : "bg-line"}`}
            />
          ))}
        </span>
      </PipelineNode>

      <PipelineNode
        title="rules / checkout-down"
        tone={isOpen && !isResolved ? "down" : hasQuorum ? "degraded" : "plain"}
        position={RULE}
        isWide
      >
        <code className="font-mono text-xs">failing &gt;= 2 for 30s</code>
        <div data-holding={hasQuorum && step >= HOLD_STEP} className="hold-meter mt-1.5 flex h-5 justify-between">
          {Array.from({ length: RULE_SECONDS }, (_, second) => (
            <span key={second} style={{ transitionDelay: step === HOLD_STEP ? `${second * 75}ms` : "0ms" }} />
          ))}
        </div>
        <NodeRow label="state">{ruleState(step, hasQuorum)}</NodeRow>
      </PipelineNode>

      <PipelineNode
        title="incidents / #142"
        tone={isResolved ? "up" : isOpen ? "down" : "plain"}
        position={INCIDENT}
        isWide
      >
        <NotifyRow label="email on-call" time="+30s" isDone={isOpen} />
        <NotifyRow label="slack #ops" time="+10m" isDone={step >= ESCALATED_STEP} />
        <NotifyRow label="ack by Priya" time="+11m" isDone={step >= ACKNOWLEDGED_STEP} />
        <NotifyRow label="resolved" time="+14m" isDone={isResolved} />
      </PipelineNode>
    </div>
  );
}

function ruleState(step: number, hasQuorum: boolean) {
  if (!hasQuorum) return "watching";
  if (step >= INCIDENT_STEP) return "firing";
  return step === HOLD_STEP ? "holding" : "pending";
}

function NotifyRow({ label, time, isDone }: { label: string; time: string; isDone: boolean }) {
  return (
    <p
      className={`flex items-center gap-2 font-mono text-xs transition-colors duration-300 ${isDone ? "text-ink" : "text-subtle"}`}
    >
      <span
        aria-hidden
        className={`size-2 rounded-xs border transition-colors duration-300 ${isDone ? "border-accent bg-accent" : "border-line-strong"}`}
      />
      {label}
      <span className="ml-auto text-subtle">{isDone ? time : "waiting"}</span>
    </p>
  );
}
