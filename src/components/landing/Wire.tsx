export type WireTone = "idle" | "sky" | "down" | "degraded" | "up";

const PULSE_COLOR: Record<Exclude<WireTone, "idle">, string> = {
  sky: "var(--sky)",
  down: "var(--down)",
  degraded: "var(--degraded)",
  up: "var(--up)",
};

type WireProps = { d: string; tone: WireTone; delayMs?: number };

export function Wire({ d, tone, delayMs = 0 }: WireProps) {
  return (
    <g fill="none">
      <path d={d} stroke="var(--line-strong)" strokeWidth={1} />
      {tone !== "idle" && (
        <path
          key={tone}
          d={d}
          pathLength={100}
          stroke={PULSE_COLOR[tone]}
          strokeWidth={2}
          strokeLinecap="round"
          className="wire-pulse"
          style={{ animationDelay: `${delayMs}ms` }}
        />
      )}
    </g>
  );
}
