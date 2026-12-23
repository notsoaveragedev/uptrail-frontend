import { useEffect, useRef, type ReactNode } from "react";
import type { AuthTrace } from "@/lib/authTrace";
import { useReportTrace } from "./trace/AuthTraceContext";

type AuthHeadingProps = {
  trace: AuthTrace;
  title: string;
  description?: ReactNode;
  autoFocus?: boolean;
};

export function AuthHeading({ trace, title, description, autoFocus = true }: AuthHeadingProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useReportTrace(trace);

  useEffect(() => {
    if (autoFocus) titleRef.current?.focus();
  }, [autoFocus]);

  return (
    <header className="mb-8">
      <title>{`${title} · Uptrail`}</title>
      <h1 ref={titleRef} tabIndex={-1} className="display text-headline-sm outline-none sm:text-hero-sm">
        {title}
      </h1>
      {description && <p className="mt-3 text-body text-pretty text-muted">{description}</p>}
    </header>
  );
}
