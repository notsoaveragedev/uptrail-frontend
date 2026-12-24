import type { ReactNode } from "react";
import { useParams } from "react-router";
import { PermissionButton } from "@/components/rbac/PermissionButton";
import { TickMeter } from "@/components/ui/TickMeter";
import { useBillingActions } from "@/hooks/useBillingActions";
import { cardLabel, formatCents, nextChargeCents, USAGE_FILL, usageLevel } from "@/lib/billing";
import { formatLongDate } from "@/lib/format";
import { PLAN_LIMITS, PLAN_NAMES } from "@/lib/plans";
import type { OrgBilling } from "@/types/billing";
import { UpgradeButton } from "./UpgradeButton";

const TICKS = 40;

export function PlanBand({ billing }: { billing: OrgBilling }) {
  const { orgSlug = "" } = useParams();
  const { switchCycle, keepYearly } = useBillingActions(billing);
  const isPro = billing.plan === "pro";
  const isYearly = billing.cycle === "yearly";
  const { used, limit, left } = monitorUsage(billing);

  return (
    <dl className="grid gap-px bg-line md:grid-cols-3">
      <BandCell
        label="Plan"
        value={PLAN_NAMES[billing.plan]}
        note={isPro ? `Billed ${billing.cycle}, customer since ${formatLongDate(billing.memberSince)}` : "Free forever"}
      >
        {isPro && billing.status !== "canceling" && (
          <PermissionButton
            permission="billing:manage"
            size="small"
            onClick={billing.nextCycle ? keepYearly : switchCycle}
          >
            {billing.nextCycle ? "Keep yearly billing" : `Switch to ${isYearly ? "monthly" : "yearly"} billing`}
          </PermissionButton>
        )}
      </BandCell>
      <NextChargeCell billing={billing} orgSlug={orgSlug} />
      <BandCell
        label="Monitors"
        value={
          <>
            {used} <span className="text-muted">of {limit}</span>
          </>
        }
        note={left > 0 ? `${left} left on this plan` : "New monitors are blocked until you upgrade or delete some"}
      >
        <TickMeter
          value={Math.min(TICKS, Math.round((used / limit) * TICKS))}
          total={TICKS}
          fillClassName={USAGE_FILL[usageLevel(used, limit)]}
          label={`${used} of ${limit} monitors used`}
        />
      </BandCell>
    </dl>
  );
}

function monitorUsage(billing: OrgBilling) {
  const used = billing.usage.monitors;
  const limit = PLAN_LIMITS[billing.plan].monitors;
  return { used, limit, left: limit - used };
}

function NextChargeCell({ billing, orgSlug }: { billing: OrgBilling; orgSlug: string }) {
  const { resume } = useBillingActions(billing);
  const date = billing.renewsAt ? formatLongDate(billing.renewsAt) : null;

  if (billing.plan === "free") {
    return (
      <BandCell label="Next charge" value="No charge" note={`Pro is ${formatCents(nextChargeCents(billing))} a month`}>
        <UpgradeButton orgSlug={orgSlug} />
      </BandCell>
    );
  }
  if (billing.status === "canceling") {
    return (
      <BandCell label="Next charge" value="No charge" note={`Pro ends on ${date}, then you move to Free`}>
        <PermissionButton permission="billing:manage" type="primary" size="small" onClick={resume}>
          Resume Pro
        </PermissionButton>
      </BandCell>
    );
  }
  return (
    <BandCell
      label="Next charge"
      value={formatCents(nextChargeCents(billing))}
      note={`${date}${billing.paymentMethod ? `, ${cardLabel(billing.paymentMethod)}` : ""}`}
    >
      {billing.nextCycle && <span className="text-xs text-muted">Monthly billing starts then</span>}
    </BandCell>
  );
}

type BandCellProps = { label: string; value: ReactNode; note: string; children?: ReactNode };

function BandCell({ label, value, note, children }: BandCellProps) {
  return (
    <div className="flex flex-col gap-1 bg-card p-4 md:p-5">
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="flex flex-1 flex-col items-start gap-1">
        <span className="display text-title text-ink">{value}</span>
        <span className="text-muted">{note}</span>
        {children && <span className="mt-auto pt-3">{children}</span>}
      </dd>
    </div>
  );
}
