import { TRAIL_LENGTH } from "@/lib/alertStats";
import type { AlertDelivery } from "@/types/alerts";

export function DeliveryTrail({ deliveries }: { deliveries: AlertDelivery[] }) {
  const failed = deliveries.filter((delivery) => !delivery.ok).length;
  const emptySlots = TRAIL_LENGTH - deliveries.length;
  const summary =
    deliveries.length === 0
      ? "No alerts sent in 30 days"
      : `${deliveries.length - failed} of the last ${deliveries.length} delivered`;

  return (
    <div className="flex flex-col gap-2">
      <div aria-hidden className="flex h-7 items-end gap-0.5">
        {Array.from({ length: emptySlots }, (_, index) => (
          <span key={`empty-${index}`} className="h-0.75 flex-1 rounded-xs bg-line" />
        ))}
        {deliveries.map((delivery, index) => (
          <span
            key={index}
            className={`skyline-bar flex-1 rounded-xs ${delivery.ok ? "h-3/5 bg-up/60" : "h-full bg-down"}`}
          />
        ))}
      </div>
      <p className="text-xs text-muted">{summary}</p>
    </div>
  );
}
