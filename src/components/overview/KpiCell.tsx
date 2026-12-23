import type { ReactNode } from "react";
import { TONE_BADGE } from "@/lib/status";

type KpiCellProps = {
  label: string;
  value: string;
  unit?: string;
  visual?: ReactNode;
  caption: ReactNode;
  pill?: ReactNode;
};

export function KpiCell({ label, value, unit, visual, caption, pill }: KpiCellProps) {
  return (
    <section className="flex flex-col bg-card px-5 py-4">
      <h2 className="flex h-5 items-center justify-between text-muted">
        {label}
        {pill}
      </h2>
      <div className="mt-2 flex items-end justify-between gap-4">
        <p className="display text-hero-sm">
          {value}
          {unit && <span className="ml-1 text-sm tracking-normal text-subtle">{unit}</span>}
        </p>
        {visual && <div className="pb-1.5">{visual}</div>}
      </div>
      <div className="mt-2 text-xs text-muted">{caption}</div>
    </section>
  );
}

export function DeltaPill({ tone, children }: { tone: "good" | "bad"; children: ReactNode }) {
  return (
    <span className={`rounded-sm px-1.5 py-0.5 font-mono text-xs ${TONE_BADGE[tone === "good" ? "up" : "down"]}`}>
      {children}
    </span>
  );
}
