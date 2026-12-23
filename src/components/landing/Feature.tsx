import type { ReactNode } from "react";
import { Container } from "./Container";
import { Reveal } from "./Reveal";

type FeatureProps = {
  id: string;
  title: string;
  subtitle: string;
  isMirrored?: boolean;
  isShaded?: boolean;
  art: ReactNode;
  children: ReactNode;
};

export function Feature({ id, title, subtitle, isMirrored = false, isShaded = false, art, children }: FeatureProps) {
  const titleId = `${id}-title`;

  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={`scroll-mt-19 border-b border-line py-14 lg:py-22 ${isShaded ? "bg-panel" : ""}`}
    >
      <Container
        className={`grid gap-8 lg:gap-x-14 ${
          isMirrored ? "lg:grid-cols-[minmax(0,1fr)_22rem]" : "lg:grid-cols-[22rem_minmax(0,1fr)]"
        }`}
      >
        <Reveal className="lg:col-span-2">
          <h2 id={titleId} className="display text-headline-sm lg:text-headline">
            {title}
          </h2>
        </Reveal>
        <Reveal className={`flex flex-col justify-center gap-6 lg:gap-9 ${isMirrored ? "lg:order-2" : ""}`}>
          <p className="text-lead font-medium text-pretty text-muted lg:text-title lg:tracking-tight">{subtitle}</p>
          {children}
        </Reveal>
        <div className="crop-marks grid min-w-0 content-center lg:min-h-144">{art}</div>
      </Container>
    </section>
  );
}
