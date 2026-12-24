import { useQuery } from "@tanstack/react-query";
import { Button } from "antd";
import { useState } from "react";
import { Navigate, useNavigate, useParams, useSearchParams } from "react-router";
import { billingQuery } from "@/api/billing";
import { CheckoutForm } from "@/components/billing/CheckoutForm";
import { CheckoutReceipt } from "@/components/billing/CheckoutReceipt";
import { PlanGains } from "@/components/billing/PlanGains";
import { UpgradeSuccess } from "@/components/billing/UpgradeSuccess";
import { RowsSkeleton } from "@/components/settings/RowsSkeleton";
import { SettingsFrame } from "@/components/settings/SettingsFrame";
import { PageHeader } from "@/components/ui/PageHeader";
import { useNow } from "@/hooks/useNow";
import { EMPTY_CARD } from "@/lib/billing";
import { findOrganization, lastOrg } from "@/lib/currentOrg";
import { paths } from "@/lib/paths";
import { readEnum } from "@/lib/searchParams";
import type { BillingCycle, Invoice } from "@/types/billing";

const CYCLES: BillingCycle[] = ["monthly", "yearly"];

type Payment = { invoice: Invoice; email: string };

export function UpgradePage() {
  const { orgSlug = "" } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { data: billing } = useQuery(billingQuery(orgSlug));
  const now = useNow(60_000);
  const [card, setCard] = useState(EMPTY_CARD);
  const [payment, setPayment] = useState<Payment | null>(null);
  const cycle = readEnum(params, "cycle", CYCLES, "monthly");
  const orgName = findOrganization(orgSlug).name;

  if (billing?.plan === "pro" && !payment) return <Navigate to={paths.billing(orgSlug)} replace />;

  return (
    <div className="flex flex-col gap-4">
      <title>{`Upgrade to Pro · ${orgName} · Uptrail`}</title>
      <PageHeader
        title={payment ? `${orgName} is on Pro` : `Upgrade ${orgName} to Pro`}
        meta={
          payment
            ? `The new limits work right away. The receipt goes to ${payment.email}.`
            : "More monitors, faster checks and a year of history."
        }
        actions={
          <Button onClick={() => navigate(paths.billing(orgSlug))}>{payment ? "Go to billing" : "Not now"}</Button>
        }
      />
      <SettingsFrame title={payment ? "Upgrade complete" : "Upgrade"}>
        {billing ? (
          <>
            <PlanGains billing={billing} />
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_24rem]">
              {payment ? (
                <UpgradeSuccess />
              ) : (
                <CheckoutForm
                  billing={billing}
                  cycle={cycle}
                  card={card}
                  onCycleChange={(next) => setParams({ cycle: next }, { replace: true })}
                  onCardChange={setCard}
                  onPaid={(invoice, email) => setPayment({ invoice, email })}
                />
              )}
              <CheckoutReceipt
                orgName={orgName}
                cycle={cycle}
                cardNumber={card.cardNumber}
                invoice={payment?.invoice ?? null}
                now={now}
              />
            </div>
          </>
        ) : (
          <RowsSkeleton rows={7} rowClassName="h-20" />
        )}
      </SettingsFrame>
    </div>
  );
}

export function UpgradeRedirect() {
  return <Navigate to={paths.upgrade(lastOrg().slug)} replace />;
}
