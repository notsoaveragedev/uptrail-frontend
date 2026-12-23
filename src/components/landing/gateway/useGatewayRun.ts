import { useRef, useState } from "react";
import { useInterval } from "@/hooks/useInterval";
import { useInView } from "@/hooks/useInView";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { gatewayRequest, stageStates, type RequestKind } from "@/lib/gateway";

const STEP_MS = 720;

export function useGatewayRun() {
  const stageRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(stageRef, { once: false, rootMargin: "0px 0px -35% 0px" });
  const isReduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [kind, setKind] = useState<RequestKind>("normal");
  const [count, setCount] = useState(0);

  const request = gatewayRequest(kind);
  const shownCount = isReduced ? request.steps.length : count;
  const isFinished = shownCount >= request.steps.length;

  useInterval(() => setCount((current) => current + 1), isInView && !isFinished ? STEP_MS : null);

  function send(next: RequestKind) {
    setKind(next);
    setCount(1);
  }

  return {
    stageRef,
    kind,
    request,
    isFinished,
    isMasked: request.steps.slice(0, shownCount).some(({ stage }) => stage === "guards"),
    states: stageStates(request.steps, shownCount),
    send,
  };
}
