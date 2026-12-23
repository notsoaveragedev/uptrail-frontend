import type { CSSProperties } from "react";
import { PLAN_LIMITS } from "@/lib/plans";

export function MonitorsArt() {
  return (
    <div className="grid h-full grid-cols-10 content-center gap-1.5">
      {Array.from({ length: PLAN_LIMITS.free.monitors }, (_, index) => (
        <span key={index} style={{ "--order": (index * 7) % 20 } as CSSProperties} className="monitor-cell" />
      ))}
    </div>
  );
}
