import { useEffect, useEffectEvent, useRef } from "react";
import { addCheck, CHECK_MS, drawDial, initialChecks } from "@/lib/checkDial";
import { REGIONS } from "@/lib/outage";
import type { RegionCode } from "@/types/monitor";

const MAX_PIXEL_RATIO = 2;
const STILL_CHECKS = 20;

type CheckDialProps = {
  failing: RegionCode[];
  isMoving: boolean;
};

export function CheckDial({ failing, isMoving }: CheckDialProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const checksRef = useRef(initialChecks());
  const progressRef = useRef(1);
  const passing = REGIONS.length - failing.length;

  const paint = useEffectEvent(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawDial(context, canvas.clientWidth, checksRef.current, progressRef.current);
  });

  const advance = useEffectEvent((elapsedMs: number) => {
    progressRef.current += Math.min(elapsedMs, CHECK_MS) / CHECK_MS;
    if (progressRef.current >= 1) {
      progressRef.current -= 1;
      checksRef.current = addCheck(checksRef.current, failing);
    }
    paint();
  });

  const addStillChecks = useEffectEvent(() => {
    for (let count = 0; count < STILL_CHECKS; count++) {
      checksRef.current = addCheck(checksRef.current, failing);
    }
    paint();
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => {
      const size = canvas.clientWidth * Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
      canvas.width = size;
      canvas.height = size;
      paint();
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isMoving) return;
    let previous = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      advance(now - previous);
      previous = now;
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [isMoving]);

  useEffect(() => {
    if (!isMoving) addStillChecks();
  }, [isMoving, failing]);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-84 lg:max-w-108">
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />
      <p className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`display text-headline-sm ${failing.length > 0 ? "text-down" : ""}`}>
          {passing}/{REGIONS.length}
        </span>
        <span className="text-xs text-muted sm:text-sm">regions pass</span>
      </p>
    </div>
  );
}
