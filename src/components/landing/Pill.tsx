import type { ReactNode } from "react";

const TONES = {
  up: "bg-up-soft text-up",
  down: "bg-down-soft text-down",
  degraded: "bg-degraded-soft text-degraded",
  info: "bg-accent-soft text-accent",
  plain: "border border-line bg-white text-muted",
};

export type PillTone = keyof typeof TONES;

export function Pill({ tone, hasDot = false, children }: { tone: PillTone; hasDot?: boolean; children: ReactNode }) {
  return (
    <span className={`pill ${TONES[tone]}`}>
      {hasDot && <span aria-hidden className="size-1.25 rounded-full bg-current" />}
      {children}
    </span>
  );
}
