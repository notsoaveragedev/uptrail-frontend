import type { CSSProperties } from "react";
import { PLAN_LIMITS } from "@/lib/plans";

export function IntervalArt() {
  return (
    <div className="flex h-full flex-col justify-center gap-3">
      <div className="flex h-10 items-end justify-between">
        {Array.from({ length: PLAN_LIMITS.pro.minIntervalSec }, (_, second) => (
          <span key={second} style={{ "--second": second } as CSSProperties} className="interval-tick" />
        ))}
      </div>
      <div className="flex justify-between font-mono text-xs text-subtle">
        <span>check</span>
        <span>next check</span>
      </div>
    </div>
  );
}
