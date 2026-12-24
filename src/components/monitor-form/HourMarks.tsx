const HOUR_SEC = 3600;

export function HourMarks({ intervalSec }: { intervalSec: number }) {
  const gap = `${(intervalSec / HOUR_SEC) * 100}%`;
  return (
    <span
      className="phase-bar h-full w-full"
      style={{ backgroundImage: `repeating-linear-gradient(to right, var(--ink) 0 1px, transparent 1px ${gap})` }}
    />
  );
}
