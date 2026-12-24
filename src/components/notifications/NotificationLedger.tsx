import type { DayGroup } from "@/lib/dates";
import type { AppNotification } from "@/types/workspace";
import { NotificationRow } from "./NotificationRow";

type NotificationLedgerProps = {
  days: DayGroup<AppNotification>[];
  selectedIds: string[];
  onSelect: (id: string, isSelected: boolean) => void;
  onOpen: (item: AppNotification) => void;
  onToggleRead: (item: AppNotification) => void;
};

export function NotificationLedger({ days, selectedIds, onSelect, onOpen, onToggleRead }: NotificationLedgerProps) {
  return (
    <div className="divide-y divide-line">
      {days.map((day) => (
        <section key={day.key} aria-label={day.label} className="grid grid-cols-1 md:grid-cols-[8rem_minmax(0,1fr)]">
          <h2 className="flex items-baseline gap-2 bg-panel px-4 py-2 md:block md:border-r md:border-line md:py-3">
            <span className="flex items-baseline gap-2 md:sticky md:top-3">
              <span className="font-medium text-ink">{day.label}</span>
              <span className="font-mono text-xs text-muted">{day.items.length}</span>
            </span>
          </h2>
          <ul className="divide-y divide-line max-md:border-t max-md:border-line">
            {day.items.map((item) => (
              <NotificationRow
                key={item.id}
                item={item}
                isSelected={selectedIds.includes(item.id)}
                isSelecting={selectedIds.length > 0}
                onSelect={(isSelected) => onSelect(item.id, isSelected)}
                onOpen={() => onOpen(item)}
                onToggleRead={() => onToggleRead(item)}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
