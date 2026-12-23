import { Button } from "antd";
import { useId, useRef, useState } from "react";
import { LuPause, LuPlay } from "react-icons/lu";
import { useInView } from "@/hooks/useInView";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useOutage } from "@/hooks/useOutage";
import { useOutageDemo } from "@/hooks/useOutageDemo";
import type { RegionCode } from "@/types/monitor";
import { Container } from "../Container";
import { StartButton } from "../StartButton";
import { CheckDial } from "./CheckDial";
import { PhaseList } from "./PhaseList";

const CHECKOUT_OUTAGE: RegionCode[] = ["BOM", "FRA"];

export function Hero({ isSignedIn }: { isSignedIn: boolean }) {
  const titleId = useId();
  const dialRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(dialRef, { once: false, rootMargin: "0px" });
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [isPaused, setIsPaused] = useState(false);
  const [hasTakenOver, setHasTakenOver] = useState(false);
  const isRunning = isInView && !isPaused;
  const { state, phase, breakRegions, fixRegions } = useOutage(isRunning);
  const isBroken = state.failing.length > 0;

  useOutageDemo(isRunning && !hasTakenOver && !prefersReducedMotion, ({ action, regions }) =>
    action === "break" ? breakRegions(regions) : fixRegions(regions),
  );

  function toggleOutage() {
    setHasTakenOver(true);
    if (isBroken) fixRegions(state.failing);
    else breakRegions(CHECKOUT_OUTAGE);
  }

  return (
    <section aria-labelledby={titleId} className="relative isolate overflow-hidden border-b border-line">
      <div aria-hidden className="sky-wash" />
      <Container className="grid items-center gap-10 py-12 lg:min-h-150 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)_minmax(0,1fr)] lg:gap-10 lg:py-14">
        <div>
          <h1 id={titleId} className="display text-hero-sm lg:text-headline xl:text-hero">
            Monitoring for APIs and AI
          </h1>
          <p className="mt-5 max-w-sm text-body text-pretty text-muted">
            Uptime checks, alerts and status pages, plus a gateway that traces every LLM call.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <StartButton isSignedIn={isSignedIn} />
            <Button size="large" shape="round" onClick={toggleOutage} className="sm:w-40">
              {isBroken ? "Restore service" : "Simulate outage"}
            </Button>
          </div>
        </div>

        <div ref={dialRef}>
          <CheckDial failing={state.failing} isMoving={isRunning && !prefersReducedMotion} />
        </div>

        <div className="lg:pl-10">
          <PhaseList phase={phase} />
          <p className="mt-6 flex items-center gap-1 text-sm text-muted lg:mt-8">
            <Button
              type="text"
              aria-label={isPaused ? "Play simulation" : "Pause simulation"}
              icon={isPaused ? <LuPlay /> : <LuPause />}
              onClick={() => setIsPaused(!isPaused)}
              className="-ml-2"
            />
            Simulated. One line is one check.
          </p>
        </div>
      </Container>
    </section>
  );
}
