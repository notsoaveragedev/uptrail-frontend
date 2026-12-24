import { useEffect, useRef, type ReactNode } from "react";

type StepHeadingProps = { id?: string; title: string; description: ReactNode; autoFocus?: boolean };

export function StepHeading({ id, title, description, autoFocus = false }: StepHeadingProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (autoFocus) titleRef.current?.focus();
  }, [autoFocus]);

  return (
    <header className="border-b border-line px-4 py-5 md:px-6 md:py-6">
      <h1 id={id} ref={titleRef} tabIndex={-1} className="display text-title text-balance text-ink outline-none">
        {title}
      </h1>
      <p className="mt-1.5 text-pretty text-muted">{description}</p>
    </header>
  );
}
