import { Button } from "antd";
import { useId, useRef, useState } from "react";
import { LuPause, LuPlay } from "react-icons/lu";
import { useInView } from "@/hooks/useInView";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useStepLoop } from "@/hooks/useStepLoop";
import { ALERT_STEP_MS, PIPELINE_STAGES, SETTLED_STEP } from "@/lib/alertDemo";
import { Container } from "../Container";
import { SectionHeading } from "../SectionHeading";
import "./alerts.css";
import { EventLog } from "./EventLog";
import { PipelineDiagram } from "./PipelineDiagram";

export function AlertFeature() {
  const titleId = useId();
  const demoRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(demoRef, { once: false });
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [isPaused, setIsPaused] = useState(false);
  const isRunning = isInView && !isPaused;
  const loopStep = useStepLoop(ALERT_STEP_MS, isRunning && !prefersReducedMotion);
  const step = prefersReducedMotion ? SETTLED_STEP : loopStep;

  return (
    <section
      id="alerts"
      aria-labelledby={titleId}
      className="scroll-mt-19 border-b border-line bg-panel py-14 lg:py-22"
    >
      <Container>
        <SectionHeading titleId={titleId} title="Alerts you can trust">
          One failed check is a hint. Two regions failing for 30 seconds is an incident, and someone hears about it.
        </SectionHeading>

        <div
          ref={demoRef}
          data-running={isRunning}
          className="alert-demo mt-10 overflow-hidden rounded-lg border border-line bg-white lg:mt-12"
        >
          <div className="flex items-center border-b border-line">
            <ol className="grid flex-1 grid-cols-5 divide-x divide-line">
              {PIPELINE_STAGES.map(({ title, steps }) => (
                <li
                  key={title}
                  className={`relative px-1 py-3 text-center text-xs transition-colors duration-300 sm:text-sm lg:px-6 lg:text-left ${
                    steps.includes(step) ? "stage-tab-active text-ink" : "text-subtle"
                  }`}
                >
                  {title}
                </li>
              ))}
            </ol>
            <div className="border-l border-line px-1.5 motion-reduce:hidden">
              <Button
                type="text"
                aria-label={isPaused ? "Play example" : "Pause example"}
                icon={isPaused ? <LuPlay /> : <LuPause />}
                onClick={() => setIsPaused(!isPaused)}
              />
            </div>
          </div>
          <div aria-hidden>
            <PipelineDiagram step={step} />
            <EventLog step={step} />
          </div>
        </div>
      </Container>
    </section>
  );
}
