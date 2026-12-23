import { Segmented } from "antd";
import { useId, useRef, useState } from "react";
import { LuArrowRight } from "react-icons/lu";
import { Link } from "react-router";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import { useInView } from "@/hooks/useInView";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { SHOWCASE_SLUG, STATUS_EXAMPLES } from "@/lib/landing";
import { paths } from "@/lib/paths";
import type { ColorScheme } from "@/lib/statusTheme";
import { useThemeMode } from "@/theme/ThemeContext";
import { CompareSlider } from "./compare/CompareSlider";
import { PublicStatusView } from "./compare/PublicStatusView";
import { TeamIncidentView } from "./compare/TeamIncidentView";
import { Container } from "./Container";
import { SectionHeading } from "./SectionHeading";

type Side = "team" | "customers";

const SCHEMES: { label: string; value: ColorScheme }[] = [
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
];

const TOUCH_SIZE = "max-lg:[&_.ant-segmented-item-label]:min-h-11 max-lg:[&_.ant-segmented-item-label]:content-center";

const SIDES: { label: string; value: Side }[] = [
  { label: "Your team", value: "team" },
  { label: "Customers", value: "customers" },
];

export function StatusCompare() {
  const titleId = useId();
  const frameRef = useRef<HTMLDivElement>(null);
  const isNearView = useInView(frameRef, { rootMargin: "400px 0px" });
  const isWide = useMediaQuery("(min-width: 64rem)");
  const { mode } = useThemeMode();
  const [chosenScheme, setChosenScheme] = useState<ColorScheme | null>(null);
  const [side, setSide] = useState<Side>("team");
  const scheme = chosenScheme ?? mode;

  const teamView = <TeamIncidentView />;
  const publicView = isNearView ? (
    <PublicStatusView scheme={scheme} isMobile={!isWide} />
  ) : (
    <SkeletonBlock isInset className="h-164" />
  );

  return (
    <section
      id="status-pages"
      aria-labelledby={titleId}
      className="scroll-mt-19 border-b border-line bg-panel py-14 lg:py-22"
    >
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading titleId={titleId} title="One incident, two audiences">
            Your team works from the raw details. Customers get a clear public status page, included free and served
            from a CDN so it stays up during your outage.
          </SectionHeading>
          <ExampleLinks />
        </div>

        <div ref={frameRef} className="mt-10 overflow-hidden rounded-xl border border-line lg:mt-14">
          <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-line bg-card px-4 py-2 lg:px-6">
            {isWide ? (
              <span className="text-body font-medium">Your team</span>
            ) : (
              <Segmented
                className={TOUCH_SIZE}
                aria-label="Incident view"
                size="large"
                value={side}
                onChange={setSide}
                options={SIDES}
              />
            )}
            <div className="flex items-center gap-4">
              {isWide && <span className="font-mono text-xs text-muted">status.shopnest.in</span>}
              <Segmented
                aria-label="Status page theme"
                size={isWide ? "middle" : "large"}
                value={scheme}
                onChange={setChosenScheme}
                options={SCHEMES}
                className={`${TOUCH_SIZE} ${!isWide && side === "team" ? "hidden" : ""}`}
              />
              {isWide && <span className="text-body font-medium">Your customers</span>}
            </div>
          </div>
          {isWide ? (
            <CompareSlider label="Compare team and customer views" left={teamView} right={publicView} />
          ) : (
            <div inert className="h-168 overflow-hidden">
              {side === "team" ? teamView : publicView}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

function ExampleLinks() {
  return (
    <div className="flex shrink-0 flex-col gap-3 lg:items-end">
      <Link
        to={paths.publicStatus(SHOWCASE_SLUG)}
        className="flex min-h-11 items-center gap-2 text-body font-medium text-accent hover:text-accent-hover"
      >
        Open this status page
        <LuArrowRight aria-hidden className="size-4" />
      </Link>
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
        More examples
        {STATUS_EXAMPLES.filter((slug) => slug !== SHOWCASE_SLUG).map((slug) => (
          <Link
            key={slug}
            to={paths.publicStatus(slug)}
            className="font-mono text-xs text-accent hover:text-accent-hover"
          >
            /status/{slug}
          </Link>
        ))}
      </p>
    </div>
  );
}
