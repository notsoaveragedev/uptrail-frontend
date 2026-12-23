import { REGIONS } from "@/lib/outage";
import type { RegionCode } from "@/types/monitor";

export const CHECK_MS = 200;

const SPOKES = 168;
const STEP = (Math.PI * 2) / SPOKES;
const TWIST = 0.42;
const INNER_RADIUS = 0.36;
const RING_GAP = 0.02;
const FAILED_COLOR = "#d42a50";
const NEW_COLOR = [22, 119, 161];
const OLD_COLOR = [148, 213, 241];

export type DialCheck = { id: number; failing: RegionCode[] };

export function addCheck(checks: DialCheck[], failing: RegionCode[]): DialCheck[] {
  return [{ id: checks[0].id + 1, failing }, ...checks].slice(0, SPOKES);
}

export function initialChecks(): DialCheck[] {
  return Array.from({ length: SPOKES }, (_, index) => ({ id: SPOKES - index, failing: [] }));
}

export function latencyRatio(id: number, ring: number) {
  const swell = Math.sin(id * 0.157 + ring * 2.1) * Math.sin(id * 0.052 + ring);
  const jitter = Math.sin(id * 12.9898 + ring * 78.233) * 43758.5453;
  return 0.8 + swell * 0.1 + (jitter - Math.floor(jitter)) * 0.1;
}

function healthyColor(age: number) {
  const channels = NEW_COLOR.map((from, index) => Math.round(from + (OLD_COLOR[index] - from) * age ** 0.7));
  return `rgb(${channels.join(" ")})`;
}

export function drawDial(ctx: CanvasRenderingContext2D, size: number, checks: DialCheck[], progress: number) {
  const radius = size / 2 - 2;
  const ringWidth = (1 - INNER_RADIUS) / REGIONS.length;

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.lineCap = "round";

  checks.forEach((check, index) => {
    const angle = -Math.PI / 2 - (index + progress) * STEP;
    const age = (index + progress) / SPOKES;
    const grow = index === 0 ? progress : 1;
    const fade = Math.min(1, (1 - age) * 8);

    REGIONS.forEach(({ code }, ring) => {
      const hasFailed = check.failing.includes(code);
      const start = INNER_RADIUS + ring * ringWidth;
      const length = (ringWidth - RING_GAP) * (hasFailed ? 1 : latencyRatio(check.id, ring)) * grow;
      const twistAt = (distance: number) => angle + ((distance - INNER_RADIUS) / (1 - INNER_RADIUS)) * TWIST;
      const end = start + length;

      ctx.globalAlpha = fade;
      ctx.strokeStyle = hasFailed ? FAILED_COLOR : healthyColor(age);
      ctx.lineWidth = hasFailed ? 1.5 : 1.1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(twistAt(start)) * start * radius, Math.sin(twistAt(start)) * start * radius);
      ctx.lineTo(Math.cos(twistAt(end)) * end * radius, Math.sin(twistAt(end)) * end * radius);
      ctx.stroke();
    });
  });
  ctx.restore();
}
