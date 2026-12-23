import { useEffect, useEffectEvent, useRef, type PointerEvent } from "react";
import { useInView } from "@/hooks/useInView";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { buildWordmark, drawWordmark, WORDMARK_FONT, type Dot, type DotGrid } from "@/lib/dotWordmark";

const REVEAL_MS = 1800;
const MAX_PIXEL_RATIO = 2;

export function DotWordmark({ text }: { text: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gridRef = useRef<DotGrid | null>(null);
  const pointerRef = useRef<Dot | null>(null);
  const elapsedRef = useRef(0);
  const isInView = useInView(canvasRef, { once: false });
  const isReduced = useMediaQuery("(prefers-reduced-motion: reduce)");

  const paint = useEffectEvent(() => {
    const context = canvasRef.current?.getContext("2d");
    if (!context || !gridRef.current) return;
    drawWordmark(context, gridRef.current, {
      progress: isReduced ? 1 : Math.min(1, elapsedRef.current / REVEAL_MS),
      seconds: isReduced ? 0 : elapsedRef.current / 1000,
      pointer: pointerRef.current,
    });
  });

  const build = useEffectEvent(() => {
    const canvas = canvasRef.current;
    const width = canvas?.parentElement?.clientWidth;
    if (!canvas || !width) return;
    const grid = buildWordmark(text, width);
    const ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
    canvas.width = grid.width * ratio;
    canvas.height = grid.height * ratio;
    canvas.style.aspectRatio = `${grid.width} / ${grid.height}`;
    canvas.getContext("2d")?.setTransform(ratio, 0, 0, ratio, 0, 0);
    gridRef.current = grid;
    paint();
  });

  useEffect(() => {
    const parent = canvasRef.current?.parentElement;
    if (!parent) return;
    let lastWidth = 0;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === lastWidth) return;
      lastWidth = entry.contentRect.width;
      build();
    });
    let isMounted = true;
    document.fonts.load(WORDMARK_FONT).then(() => isMounted && observer.observe(parent));
    return () => {
      isMounted = false;
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!isInView || isReduced) return;
    let previous = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      elapsedRef.current += Math.min(now - previous, 50);
      previous = now;
      paint();
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [isInView, isReduced]);

  function trackPointer(event: PointerEvent<HTMLCanvasElement>) {
    pointerRef.current = { x: event.nativeEvent.offsetX, y: event.nativeEvent.offsetY };
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      onPointerMove={trackPointer}
      onPointerLeave={() => (pointerRef.current = null)}
      className="block aspect-4/1 w-full"
    />
  );
}
