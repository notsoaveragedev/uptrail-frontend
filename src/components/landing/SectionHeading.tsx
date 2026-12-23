import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

type SectionHeadingProps = {
  titleId: string;
  title: ReactNode;
  className?: string;
  children?: ReactNode;
};

export function SectionHeading({ titleId, title, className = "", children }: SectionHeadingProps) {
  return (
    <Reveal className={className}>
      <h2 id={titleId} className="display max-w-3xl text-headline-sm lg:text-headline">
        {title}
      </h2>
      {children && <p className="mt-4 max-w-xl text-body text-pretty text-muted lg:text-lead">{children}</p>}
    </Reveal>
  );
}
