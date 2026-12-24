import type { IconType } from "react-icons";
import { LuActivity, LuArrowRight, LuBell, LuGlobe, LuLayoutDashboard, LuUserPlus } from "react-icons/lu";
import { Link } from "react-router";
import { displayUrl } from "@/lib/monitors";
import { isIncluded, type OnboardingDraft } from "@/lib/onboarding";
import { paths } from "@/lib/paths";
import { StepHeading } from "./StepHeading";

type NextStep = { icon: IconType; title: string; detail: string; to: string };

export function DoneScreen({ draft }: { draft: OnboardingDraft }) {
  return (
    <section className="flex min-w-0 flex-col">
      <StepHeading title={`${draft.organization.name} is ready`} description={summary(draft)} autoFocus />
      <ul className="divide-y divide-line">
        {nextSteps(draft).map(({ icon: Icon, title, detail, to }) => (
          <li key={title}>
            <Link
              to={to}
              className="group flex items-center gap-4 px-4 py-4 text-ink transition-colors hover:bg-hover hover:text-ink md:px-6"
            >
              <Icon aria-hidden className="size-4.5 shrink-0 text-muted" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-medium">{title}</span>
                <span className="text-xs text-muted">{detail}</span>
              </span>
              <LuArrowRight
                aria-hidden
                className="size-4 text-muted transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function summary(draft: OnboardingDraft) {
  if (!isIncluded(draft, "monitor")) return "Nothing is being checked yet. Add a monitor to start.";
  const { url, intervalSec } = draft.monitor;
  const minutes = intervalSec / 60;
  const checks = `We're checking ${displayUrl(url)} every ${minutes === 1 ? "minute" : `${minutes} minutes`}`;
  return isIncluded(draft, "alerts") ? `${checks} and will email ${draft.alerts.email} if it goes down.` : `${checks}.`;
}

function nextSteps(draft: OnboardingDraft): NextStep[] {
  const orgSlug = draft.organization.slug;
  const steps: (NextStep | false)[] = [
    !isIncluded(draft, "monitor") && {
      icon: LuActivity,
      title: "Add your first monitor",
      detail: "A URL, a certificate or a response time.",
      to: paths.monitorNew(orgSlug),
    },
    {
      icon: LuLayoutDashboard,
      title: "Open the overview",
      detail: "See checks arrive live.",
      to: paths.overview(orgSlug),
    },
    !isIncluded(draft, "alerts") && {
      icon: LuBell,
      title: "Add an alert channel",
      detail: "Nobody hears about downtime until you do.",
      to: paths.alertChannels(orgSlug),
    },
    {
      icon: LuUserPlus,
      title: "Invite your team",
      detail: "Choose what each person can do.",
      to: paths.settings(orgSlug, "members"),
    },
    {
      icon: LuGlobe,
      title: draft.statusPage.isEnabled ? "Design and publish your status page" : "Create a status page",
      detail: draft.statusPage.isEnabled
        ? "It's a draft until you publish it."
        : "Show your users what's up and what's down.",
      to: paths.statusPages(orgSlug),
    },
  ];
  return steps.filter((step) => step !== false);
}
