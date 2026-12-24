import { useNow } from "@/hooks/useNow";
import { formatInZone, hourInZone, offsetLabel, zoneCity } from "@/lib/timezones";

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const HOUR_LABELS = [0, 6, 12, 18];

export function DayRuler({ timezone }: { timezone: string }) {
  const now = useNow(30_000);
  const current = hourInZone(now, timezone);

  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs text-muted">
        <span className="font-mono text-ink">{formatInZone(now, timezone, true)}</span> in {zoneCity(timezone)},{" "}
        {offsetLabel(timezone)}
      </p>
      <div aria-hidden className="flex h-6 items-end gap-0.5">
        {HOURS.map((hour) => (
          <span
            key={hour}
            className={`flex-1 rounded-xs transition-[height] duration-200 ${hourClass(hour, current)}`}
          />
        ))}
      </div>
      <div aria-hidden className="grid grid-cols-4 font-mono text-caps text-subtle">
        {HOUR_LABELS.map((hour) => (
          <span key={hour}>{String(hour).padStart(2, "0")}:00</span>
        ))}
      </div>
    </div>
  );
}

function hourClass(hour: number, current: number) {
  if (hour === current) return "h-full bg-ink";
  return hour < current ? "h-1/2 bg-muted" : "h-0.5 bg-line-strong";
}
