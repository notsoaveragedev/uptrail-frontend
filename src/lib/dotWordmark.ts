export type Dot = { x: number; y: number };

export type DotGrid = { dots: Dot[]; gap: number; width: number; height: number };

const COLUMNS = 210;
const MIN_GAP = 4;
const REVEAL_SPREAD = 0.55;
const POINTER_REACH = 90;
const SKY = "#29abe2";
const BRAND = "#d4531a";

export const WORDMARK_FONT = '600 100px "Geist Variable"';

export function buildWordmark(text: string, width: number): DotGrid {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.font = WORDMARK_FONT;
  context.letterSpacing = "-5px";
  const metrics = context.measureText(text);
  const inkWidth = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
  const inkHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
  const scale = width / inkWidth;
  const height = Math.ceil(inkHeight * scale);

  canvas.width = Math.ceil(width);
  canvas.height = height;
  context.font = WORDMARK_FONT;
  context.letterSpacing = "-5px";
  context.scale(scale, scale);
  context.fillText(text, metrics.actualBoundingBoxLeft, metrics.actualBoundingBoxAscent);

  const gap = Math.max(MIN_GAP, width / COLUMNS);
  const { data } = context.getImageData(0, 0, canvas.width, height);
  const dots: Dot[] = [];
  for (let y = gap / 2; y < height; y += gap) {
    for (let x = gap / 2; x < width; x += gap) {
      const alpha = data[(Math.floor(y) * canvas.width + Math.floor(x)) * 4 + 3];
      if (alpha > 128) dots.push({ x, y });
    }
  }
  return { dots, gap, width, height };
}

export function revealAt(position: number, progress: number) {
  const local = (progress - position * REVEAL_SPREAD) / (1 - REVEAL_SPREAD);
  const clamped = Math.min(1, Math.max(0, local));
  return 1 - (1 - clamped) ** 3;
}

type WordmarkFrame = { progress: number; seconds: number; pointer: Dot | null };

export function drawWordmark(ctx: CanvasRenderingContext2D, grid: DotGrid, frame: WordmarkFrame) {
  const { dots, gap, width, height } = grid;
  const near = new Path2D();
  const rest = new Path2D();

  for (const { x, y } of dots) {
    const reveal = revealAt(x / width, frame.progress);
    if (reveal === 0) continue;
    const wave = 0.76 + 0.24 * Math.sin(x * 0.011 + y * 0.016 - frame.seconds * 1.6);
    const distance = frame.pointer ? Math.hypot(x - frame.pointer.x, y - frame.pointer.y) : Infinity;
    const lift = Math.max(0, 1 - distance / POINTER_REACH);
    const radius = gap * 0.42 * reveal * Math.min(1.15, wave + lift * 0.5);
    const top = y + (1 - reveal) * height * 0.5;
    const path = lift > 0.15 ? near : rest;
    path.moveTo(x + radius, top);
    path.arc(x, top, radius, 0, Math.PI * 2);
  }

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = SKY;
  ctx.fill(rest);
  ctx.fillStyle = BRAND;
  ctx.fill(near);
}
