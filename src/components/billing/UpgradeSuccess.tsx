import { useEffect, useRef } from "react";
import type { IconType } from "react-icons";
import { LuActivity, LuArrowRight, LuReceipt, LuUserPlus, LuUsers } from "react-icons/lu";
import { Link, useParams } from "react-router";
import { paths } from "@/lib/paths";
import { PLAN_LIMITS } from "@/lib/plans";

export function UpgradeSuccess() {
  const { orgSlug = "" } = useParams();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => headingRef.current?.focus(), []);

  const nextSteps: { icon: IconType; title: string; detail: string; to: string }[] = [
    {
      icon: LuActivity,
      title: "Add a faster monitor",
      detail: `Checks can now run every ${PLAN_LIMITS.pro.minIntervalSec} seconds.`,
      to: paths.monitorNew(orgSlug),
    },
    {
      icon: LuUserPlus,
      title: "Invite your team",
      detail: "There's no member limit.",
      to: paths.section(orgSlug, "settings/members"),
    },
    {
      icon: LuUsers,
      title: "Create a custom role",
      detail: "Choose exactly what people can do.",
      to: paths.section(orgSlug, "settings/roles"),
    },
    { icon: LuReceipt, title: "See your billing", detail: "Your plan, card and invoices.", to: paths.billing(orgSlug) },
  ];

  return (
    <section className="flex min-w-0 flex-col">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="border-b border-line px-4 py-4 font-medium text-ink outline-none md:px-5"
      >
        Payment received. What's next?
      </h2>
      <ul className="divide-y divide-line">
        {nextSteps.map(({ icon: Icon, title, detail, to }) => (
          <li key={title}>
            <Link
              to={to}
              className="group flex items-center gap-4 px-4 py-4 text-ink transition-colors hover:bg-hover hover:text-ink md:px-5"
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
