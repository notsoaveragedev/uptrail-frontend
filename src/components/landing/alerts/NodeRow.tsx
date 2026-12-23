import type { ReactNode } from "react";

export function NodeRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className="flex items-center justify-between gap-2 text-xs whitespace-nowrap">
      <span className="text-subtle">{label}</span>
      <span className="truncate font-mono">{children}</span>
    </p>
  );
}
