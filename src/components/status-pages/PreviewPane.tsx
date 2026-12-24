import { Segmented } from "antd";
import { useMemo, useState } from "react";
import { LuMonitor, LuSmartphone } from "react-icons/lu";
import { StatusPageView } from "@/components/public-status/StatusPageView";
import { useElementWidth } from "@/hooks/useElementWidth";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { rootFontSize } from "@/lib/dom";
import { withPreviewState, type PreviewState } from "@/lib/publicStatus";
import type { StatusSnapshot, StatusTheme } from "@/types/statusPage";

type Viewport = "desktop" | "mobile";

type PreviewPaneProps = {
  snapshot: StatusSnapshot;
  theme: StatusTheme;
  highlightedId: string | null;
};

const VIEWPORT_REM: Record<Viewport, number> = { desktop: 64, mobile: 24.375 };

const VIEWPORT_OPTIONS = [
  { value: "desktop" as const, label: "Desktop", icon: <LuMonitor aria-hidden /> },
  { value: "mobile" as const, label: "Mobile", icon: <LuSmartphone aria-hidden /> },
];

const STATE_OPTIONS = [
  { value: "live" as const, label: "Live" },
  { value: "working" as const, label: "All working" },
  { value: "outage" as const, label: "Outage" },
];

export function PreviewPane({ snapshot, theme, highlightedId }: PreviewPaneProps) {
  const isPhone = useMediaQuery("(max-width: 767px)");
  const [viewport, setViewport] = useState<Viewport>(isPhone ? "mobile" : "desktop");
  const [state, setState] = useState<PreviewState>("live");
  const [stageRef, stageWidth] = useElementWidth<HTMLDivElement>();
  const widthRem = VIEWPORT_REM[viewport];
  const zoom = stageWidth ? Math.min(1, stageWidth / (widthRem * rootFontSize())) : 1;
  const shown = useMemo(() => ({ ...withPreviewState(snapshot, state), theme }), [snapshot, state, theme]);

  return (
    <section aria-label="Live preview" className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-3">
        <Segmented<PreviewState> aria-label="Preview with" value={state} onChange={setState} options={STATE_OPTIONS} />
        <Segmented<Viewport>
          aria-label="Preview size"
          value={viewport}
          onChange={setViewport}
          options={VIEWPORT_OPTIONS}
        />
      </header>
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto bg-panel p-4">
        <div ref={stageRef}>
          <div
            style={{ zoom, width: `${widthRem}rem` }}
            className="mx-auto overflow-hidden rounded-lg border border-line-strong"
          >
            <StatusPageView snapshot={shown} isPreview viewport={viewport} highlightedId={highlightedId} />
          </div>
        </div>
      </div>
    </section>
  );
}
