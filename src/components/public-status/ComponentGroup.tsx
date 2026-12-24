import { useId, useState } from "react";
import { LuChevronRight } from "react-icons/lu";
import { plural } from "@/lib/format";
import { worstStatus } from "@/lib/publicStatus";
import type { ComponentStatus, PublicIncident, SnapshotComponent, SnapshotDay } from "@/types/statusPage";
import { ComponentRow } from "./ComponentRow";
import { ComponentStatusLabel } from "./ComponentStatusLabel";
import type { DayCursor } from "./DayStrip";

export type RowOptions = {
  incidents: PublicIncident[];
  dayCount: number;
  showBars: boolean;
  isMobile: boolean;
  cursor: DayCursor;
  onOpenDay: (day: SnapshotDay) => void;
};

type ComponentGroupProps = {
  name: string;
  components: SnapshotComponent[];
  isOpenByDefault: boolean;
  flashingIds: Set<string>;
  highlightedId: string | null;
  firstDelayMs: number;
  rowOptions: RowOptions;
};

const ROW_STAGGER_MS = 20;

export function ComponentGroup({
  name,
  components,
  isOpenByDefault,
  flashingIds,
  highlightedId,
  firstDelayMs,
  rowOptions,
}: ComponentGroupProps) {
  const listId = useId();
  const status = worstStatus(components);
  const [choice, setChoice] = useState<{ status: ComponentStatus; isOpen: boolean } | null>(null);
  const isHighlighted = components.some((item) => item.id === highlightedId);
  const isOpen = isHighlighted || (choice?.status === status ? choice.isOpen : isOpenByDefault);

  return (
    <section>
      <h3>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={listId}
          onClick={() => setChoice({ status, isOpen: !isOpen })}
          className={`flex h-10 w-full cursor-pointer items-center gap-2 border-t border-line bg-panel text-left hover:bg-hover focus-visible:-outline-offset-2 ${rowOptions.isMobile ? "px-4" : "px-5"}`}
        >
          <LuChevronRight
            aria-hidden
            className={`size-4 shrink-0 text-subtle transition-transform ${isOpen ? "rotate-90" : ""}`}
          />
          <span className="min-w-0 truncate font-medium">{name || "Components"}</span>
          {!isOpen && (
            <>
              <span className="text-xs whitespace-nowrap text-muted">{plural(components.length, "component")}</span>
              <span className={`ml-auto ${rowOptions.isMobile ? "" : "w-30"}`}>
                <ComponentStatusLabel status={status} />
              </span>
            </>
          )}
        </button>
      </h3>
      {isOpen && (
        <ul id={listId}>
          {components.map((component, index) => (
            <ComponentRow
              key={component.id}
              component={component}
              isFlashing={flashingIds.has(component.id)}
              isHighlighted={component.id === highlightedId}
              delayMs={Math.min(firstDelayMs + index * ROW_STAGGER_MS, 200)}
              {...rowOptions}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
