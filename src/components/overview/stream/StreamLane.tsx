import { useEffect, useEffectEvent, useRef, useState, type PointerEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { useElementSize } from "@/hooks/useElementSize";
import { checksBetween, findCheckAt, STREAM_WINDOW_MS, streamX, tickHeight, type StreamCheck } from "@/lib/checkStream";
import { readCssVar } from "@/lib/dom";
import { latencyText } from "@/lib/format";
import { paths } from "@/lib/paths";
import { STATUS_LABELS, STATUS_TEXT } from "@/lib/status";
import type { Monitor } from "@/types/monitor";
import { useThemeMode } from "@/theme/ThemeContext";

const TICK_WIDTH = 3;
const TICK_GROW_MS = 350;
const PADDING_TOP = 8;
const STILL_REFRESH_MS = 10_000;

type StreamLaneProps = { monitors: Monitor[]; isMoving: boolean; isPaused: boolean };

export function StreamLane({ monitors, isMoving, isPaused }: StreamLaneProps) {
  const navigate = useNavigate();
  const { orgSlug = "" } = useParams();
  const { mode } = useThemeMode();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [startedAt] = useState(Date.now);
  const nowRef = useRef(startedAt);
  const { width, height } = useElementSize(canvasRef);
  const [hovered, setHovered] = useState<{ check: StreamCheck; x: number } | null>(null);
  const isRunning = isMoving && !hovered;

  const paint = useEffectEvent(() => {
    const context = canvasRef.current?.getContext("2d");
    if (!context || width === 0) return;
    const colors = {
      up: readCssVar("--up"),
      degraded: readCssVar("--degraded"),
      down: readCssVar("--down"),
      paused: readCssVar("--line-strong"),
    };
    const ratio = window.devicePixelRatio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    for (const check of checksBetween(monitors, nowRef.current - STREAM_WINDOW_MS, nowRef.current)) {
      const growth = Math.min(1, (nowRef.current - check.at) / TICK_GROW_MS);
      const tick = (height - PADDING_TOP) * tickHeight(check.latencyMs) * growth;
      context.fillStyle = colors[check.status];
      context.fillRect(streamX(check.at, nowRef.current, width) - TICK_WIDTH, height - tick, TICK_WIDTH, tick);
    }
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;
    paint();
  }, [width, height, mode, monitors]);

  useEffect(() => {
    if (!isRunning) return;
    let frame = requestAnimationFrame(function step() {
      nowRef.current = Date.now();
      paint();
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [isRunning]);

  useEffect(() => {
    if (isMoving || isPaused) return;
    const timer = setInterval(() => {
      nowRef.current = Date.now();
      paint();
    }, STILL_REFRESH_MS);
    return () => clearInterval(timer);
  }, [isMoving, isPaused]);

  function trackPointer(event: PointerEvent) {
    const x = event.nativeEvent.offsetX;
    const visible = checksBetween(monitors, nowRef.current - STREAM_WINDOW_MS, nowRef.current);
    const check = findCheckAt(visible, x, nowRef.current, width);
    setHovered(check && { check, x: streamX(check.at, nowRef.current, width) });
  }

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        aria-hidden
        onPointerMove={trackPointer}
        onPointerLeave={() => setHovered(null)}
        onClick={() => hovered && navigate(paths.monitor(orgSlug, hovered.check.monitorId))}
        className={`absolute inset-0 size-full ${hovered ? "cursor-pointer" : ""}`}
      />
      {hovered && (
        <div
          role="presentation"
          data-theme="dark"
          className="pointer-events-none absolute bottom-full z-10 mb-1 rounded-md border border-line-strong bg-card px-3 py-2 text-xs whitespace-nowrap text-ink shadow-overlay"
          style={{ left: hovered.x, transform: `translateX(${hovered.x > width / 2 ? "-100%" : "0"})` }}
        >
          <p className="font-medium">{hovered.check.monitorName}</p>
          <p className="mt-0.5 flex gap-3 font-mono">
            <span className={STATUS_TEXT[hovered.check.status]}>{STATUS_LABELS[hovered.check.status]}</span>
            {hovered.check.status === "down" ? "Timeout" : latencyText(hovered.check.latencyMs)}
          </p>
        </div>
      )}
    </div>
  );
}
