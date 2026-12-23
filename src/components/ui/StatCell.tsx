import type { ReactNode } from "react";

export function StatCell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 bg-card px-4 py-3.5">
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="display text-display text-ink [&_.font-mono]:font-sans [&_.text-xs]:tracking-normal">
        {children}
      </dd>
    </div>
  );
}
