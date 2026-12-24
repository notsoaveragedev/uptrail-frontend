import type { HTMLAttributes } from "react";

type SettingsFrameProps = HTMLAttributes<HTMLElement> & { title: string };

export function SettingsFrame({ title, children, className = "", ...props }: SettingsFrameProps) {
  return (
    <section {...props} className={`overflow-clip rounded-lg border border-line bg-card ${className}`}>
      <h2 className="sr-only">{title}</h2>
      {children}
    </section>
  );
}
