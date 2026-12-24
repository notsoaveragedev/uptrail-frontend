import type { ReactNode } from "react";
import type { Tone } from "@/lib/status";
import { FRAME } from "./layout";
import { ToneIcon } from "./ToneIcon";

type PublicNoticeProps = {
  tone: Tone;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
};

export function PublicNotice({ tone, title, children, actions }: PublicNoticeProps) {
  return (
    <section role="status" className={FRAME}>
      <div className="flex gap-3 p-5">
        <ToneIcon tone={tone} className="mt-0.5 size-5" />
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 tabIndex={-1} className="text-lead font-medium tracking-tight outline-none">
            {title}
          </h1>
          {children && <div className="text-muted">{children}</div>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-4 border-t border-line px-5 py-3">{actions}</div>}
    </section>
  );
}
