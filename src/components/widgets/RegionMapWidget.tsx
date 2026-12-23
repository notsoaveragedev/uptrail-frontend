import { LatencyValue } from "@/components/monitors/LatencyValue";
import { StatusDot } from "@/components/ui/StatusDot";
import { useWidgetData } from "@/hooks/useWidgetData";
import { formatUptime } from "@/lib/format";
import { STATUS_FILL, STATUS_LABELS, STATUS_TEXT } from "@/lib/status";
import {
  readConfig,
  REGION_METRIC_LABELS,
  regionMapConfigSchema,
  thresholdStatus,
  type RegionMapConfig,
} from "@/lib/widgetConfig";
import type { WidgetProps } from "@/types/dashboard";
import type { RegionMapData, RegionTile } from "@/types/widgetData";
import { WidgetState } from "./WidgetState";

export function RegionMapWidget({ widget, range }: WidgetProps) {
  const query = useWidgetData<"region_map">(widget, range);
  const config = readConfig(regionMapConfigSchema, widget);

  return (
    <WidgetState type="region_map" query={query} noun="region data">
      {(data) => <RegionMapView data={data} config={config} />}
    </WidgetState>
  );
}

function RegionMapView({ data, config }: { data: RegionMapData; config: RegionMapConfig }) {
  return (
    <div className="grid-lines size-full overflow-y-auto rounded-md border border-line bg-panel">
      <ul className="-mr-px -mb-px grid min-h-full auto-rows-fr grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))]">
        {data.tiles.map((tile) => (
          <RegionTileView key={tile.code} tile={tile} config={config} />
        ))}
      </ul>
    </div>
  );
}

function RegionTileView({ tile, config }: { tile: RegionTile; config: RegionMapConfig }) {
  const isDown = tile.status === "down";
  const isUptime = config.metric === "uptime";
  const breach = thresholdStatus(tile.value, config, !isUptime);
  const tone = breach ? STATUS_TEXT[breach] : "text-ink";

  return (
    <li
      aria-label={`${tile.city}: ${STATUS_LABELS[tile.status]}`}
      className={`flex min-h-16 flex-col justify-between border-r border-b border-line px-3 py-2.5 ${isDown ? "bg-down-soft" : "bg-card"}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-sm font-medium">{tile.code}</span>
        <StatusDot fill={STATUS_FILL[tile.status]} />
      </div>
      <span className="truncate text-xs text-muted">{tile.city}</span>
      <p className="mt-1 flex items-baseline justify-between gap-2">
        <span className="text-xs font-medium text-subtle">{REGION_METRIC_LABELS[config.metric]}</span>
        {isUptime ? (
          <span className={`font-mono text-md ${tone}`}>{formatUptime(tile.value)}</span>
        ) : (
          <LatencyValue ms={tile.value} tone={tone} className="text-md" />
        )}
      </p>
    </li>
  );
}
