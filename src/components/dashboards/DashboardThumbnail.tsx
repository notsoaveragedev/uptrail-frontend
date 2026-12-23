import type { ReactNode } from "react";
import { thumbnailBlocks, THUMBNAIL_SIZE, type ThumbnailBlock } from "@/lib/dashboards";
import type { DashboardWidget, LayoutItem, WidgetType } from "@/types/dashboard";
import type { MonitorStatus } from "@/types/monitor";

type DashboardThumbnailProps = {
  layout: LayoutItem[];
  widgets: DashboardWidget[];
  statuses?: MonitorStatus[];
  className?: string;
};

type Box = { x: number; y: number; width: number; height: number };

type GlyphProps = Box & { statuses: MonitorStatus[] };

const CHART_POINTS = [0.62, 0.48, 0.55, 0.3, 0.46, 0.36, 0.42, 0.22, 0.34, 0.28];
const KPI_BARS = [0.4, 0.55, 0.45, 0.7, 0.6, 0.85, 0.75, 1];
const HISTOGRAM_BARS = [0.12, 0.35, 0.7, 1, 0.82, 0.5, 0.3, 0.16, 0.08];
const LOG_WIDTHS = [0.85, 0.6, 0.75, 0.5, 0.7];
const SLOWEST_WIDTHS = [1, 0.7, 0.45, 0.3];
const TILE_COUNT = 6;
const HEATMAP_COLUMNS = 24;
const HEATMAP_ROWS = 5;

const STATUS_SVG_FILL: Record<MonitorStatus, string> = {
  up: "fill-up",
  degraded: "fill-degraded",
  down: "fill-down",
  paused: "fill-line-strong",
};

export function DashboardThumbnail({ layout, widgets, statuses = [], className = "h-36" }: DashboardThumbnailProps) {
  return (
    <svg
      role="img"
      aria-label={`Layout preview with ${widgets.length} widgets`}
      viewBox={`0 0 ${THUMBNAIL_SIZE.width} ${THUMBNAIL_SIZE.height}`}
      className={`w-full ${className}`}
    >
      {thumbnailBlocks(layout, widgets).map((block) => (
        <g key={block.id}>
          <rect
            x={block.x}
            y={block.y}
            width={block.width}
            height={block.height}
            rx={2}
            className="fill-card stroke-line"
            vectorEffect="non-scaling-stroke"
          />
          <BlockGlyph block={block} statuses={statuses} />
        </g>
      ))}
    </svg>
  );
}

function BlockGlyph({ block, statuses }: { block: ThumbnailBlock; statuses: MonitorStatus[] }) {
  const pad = Math.min(5, block.width / 6, block.height / 5);
  const Glyph = GLYPHS[block.type];

  return (
    <Glyph
      x={block.x + pad}
      y={block.y + pad}
      width={block.width - pad * 2}
      height={block.height - pad * 2}
      statuses={statuses}
    />
  );
}

function Bars({ x, y, width, height, values }: Box & { values: number[] }) {
  const pitch = width / values.length;
  return values.map((value, index) => (
    <rect
      key={index}
      x={x + index * pitch}
      y={y + height * (1 - value)}
      width={pitch * 0.72}
      height={height * value}
      rx={0.5}
      className="fill-series-1"
      fillOpacity={index === values.length - 1 ? 1 : 0.4}
    />
  ));
}

function ChartGlyph({ x, y, width, height }: GlyphProps) {
  const points = CHART_POINTS.map(
    (value, index) => `${x + (index / (CHART_POINTS.length - 1)) * width},${y + value * height}`,
  ).join(" ");

  return (
    <>
      <polygon
        points={`${x},${y + height} ${points} ${x + width},${y + height}`}
        className="fill-series-1"
        fillOpacity={0.1}
      />
      <polyline
        points={points}
        fill="none"
        className="stroke-series-1"
        strokeWidth={1.25}
        vectorEffect="non-scaling-stroke"
      />
    </>
  );
}

function KpiGlyph({ x, y, width, height }: GlyphProps) {
  return (
    <>
      <rect x={x} y={y} width={width * 0.42} height={height * 0.32} rx={1} className="fill-ink" fillOpacity={0.75} />
      <Bars x={x} y={y + height * 0.5} width={width} height={height * 0.5} values={KPI_BARS} />
    </>
  );
}

function HeatmapGlyph({ x, y, width, height, statuses }: GlyphProps) {
  const pitchX = width / HEATMAP_COLUMNS;
  const pitchY = height / HEATMAP_ROWS;

  return Array.from({ length: HEATMAP_ROWS * HEATMAP_COLUMNS }, (_, index) => {
    const row = Math.floor(index / HEATMAP_COLUMNS);
    const column = index % HEATMAP_COLUMNS;
    const status = column === HEATMAP_COLUMNS - 1 ? (statuses[row] ?? "up") : "up";
    return (
      <rect
        key={index}
        x={x + column * pitchX}
        y={y + row * pitchY}
        width={pitchX * 0.78}
        height={pitchY * 0.7}
        rx={0.5}
        className={STATUS_SVG_FILL[status]}
        fillOpacity={status === "up" ? 0.45 : 1}
      />
    );
  });
}

function HistogramGlyph(box: GlyphProps) {
  return <Bars {...box} values={HISTOGRAM_BARS} />;
}

function TimelineGlyph({ x, y, width, height }: GlyphProps) {
  return [0.2, 0.5, 0.8].map((lane, index) => (
    <g key={lane}>
      <rect x={x} y={y + height * lane} width={width} height={0.6} className="fill-line-strong" />
      {index < 2 && (
        <rect
          x={x + width * (index === 0 ? 0.18 : 0.62)}
          y={y + height * lane - 2}
          width={width * 0.14}
          height={4}
          rx={1}
          className="fill-muted"
        />
      )}
    </g>
  ));
}

function SlowestGlyph({ x, y, width, height }: GlyphProps) {
  const pitch = height / SLOWEST_WIDTHS.length;
  return SLOWEST_WIDTHS.map((value, index) => (
    <g key={index}>
      <rect x={x} y={y + (index + 0.4) * pitch} width={width * 0.42} height={1.4} className="fill-line-strong" />
      <rect
        x={x + width * 0.52}
        y={y + (index + 0.25) * pitch}
        width={width * 0.48 * value}
        height={Math.min(4, pitch * 0.5)}
        rx={0.5}
        className="fill-series-1"
        fillOpacity={0.6}
      />
    </g>
  ));
}

function RegionGlyph({ x, y, width, height }: GlyphProps) {
  return Array.from({ length: TILE_COUNT }, (_, index) => (
    <rect
      key={index}
      x={x + (index % 3) * (width / 3) + 1}
      y={y + Math.floor(index / 3) * (height / 2) + 1}
      width={width / 3 - 2}
      height={height / 2 - 2}
      rx={1}
      className="fill-panel stroke-line-strong"
      vectorEffect="non-scaling-stroke"
    />
  ));
}

function LogGlyph({ x, y, width, height, statuses }: GlyphProps) {
  const pitch = height / LOG_WIDTHS.length;
  return LOG_WIDTHS.map((value, index) => (
    <g key={index}>
      <circle
        cx={x + 1.5}
        cy={y + (index + 0.5) * pitch}
        r={1.5}
        className={STATUS_SVG_FILL[statuses[index] ?? "up"]}
      />
      <rect
        x={x + 6}
        y={y + (index + 0.5) * pitch - 0.7}
        width={(width - 6) * value}
        height={1.4}
        className="fill-line-strong"
      />
    </g>
  ));
}

function TextGlyph({ x, y, width, height }: GlyphProps) {
  return [0.45, 0.9, 0.75, 0.5].map((value, index) => (
    <rect
      key={index}
      x={x}
      y={y + index * (height / 4)}
      width={width * value}
      height={index === 0 ? 2.4 : 1.4}
      rx={0.5}
      className={index === 0 ? "fill-subtle" : "fill-line-strong"}
    />
  ));
}

const GLYPHS: Record<WidgetType, (props: GlyphProps) => ReactNode> = {
  latency_chart: ChartGlyph,
  kpi: KpiGlyph,
  heatmap: HeatmapGlyph,
  histogram: HistogramGlyph,
  incident_timeline: TimelineGlyph,
  region_map: RegionGlyph,
  slowest: SlowestGlyph,
  live_log: LogGlyph,
  text: TextGlyph,
};
