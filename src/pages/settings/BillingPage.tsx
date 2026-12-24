import { useQuery } from "@tanstack/react-query";
import { Alert } from "antd";
import { Suspense } from "react";
import { useParams } from "react-router";
import { billingQuery } from "@/api/billing";
import { InvoicesSection } from "@/components/billing/InvoicesSection";
import { PaymentCells } from "@/components/billing/PaymentCells";
import { PlanBand } from "@/components/billing/PlanBand";
import { PlanLedger } from "@/components/billing/PlanLedger";
import { UpgradeButton } from "@/components/billing/UpgradeButton";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { PermissionButton } from "@/components/rbac/PermissionButton";
import { RowsSkeleton } from "@/components/settings/RowsSkeleton";
import { SettingsFrame } from "@/components/settings/SettingsFrame";
import { ActionRow } from "@/components/settings/SettingsRow";
import { useBillingActions } from "@/hooks/useBillingActions";
import { useLazyDisclosure } from "@/hooks/useLazyDisclosure";
import { limitWarning } from "@/lib/billing";
import { formatLongDate } from "@/lib/format";
import { lazyComponent } from "@/lib/lazyPage";
import type { OrgBilling } from "@/types/billing";

const UpdatePaymentModal = lazyComponent(() => import("@/components/billing/UpdatePaymentModal"), "UpdatePaymentModal");
const BillingDetailsModal = lazyComponent(
  () => import("@/components/billing/BillingDetailsModal"),
  "BillingDetailsModal",
);

export function BillingPage() {
  return (
    <>
      <title>Usage & billing · Settings · Uptrail</title>
      <SectionErrorBoundary>
        <Billing />
      </SectionErrorBoundary>
    </>
  );
}

function Billing() {
  const { orgSlug = "" } = useParams();
  const { data: billing } = useQuery(billingQuery(orgSlug));

  if (billing) return <BillingSections billing={billing} />;
  return (
    <SettingsFrame title="Usage & billing">
      <RowsSkeleton rows={10} />
    </SettingsFrame>
  );
}

function BillingSections({ billing }: { billing: OrgBilling }) {
  const payment = useLazyDisclosure();
  const details = useLazyDisclosure();
  const { cancelPlan } = useBillingActions(billing);

  return (
    <div className="flex flex-col gap-4">
      <BillingAlert billing={billing} onUpdateCard={payment.open} />
      <SettingsFrame title="Usage & billing" className="divide-y divide-line">
        <PlanBand billing={billing} />
        <PlanLedger billing={billing} />
        <PaymentCells billing={billing} onUpdateCard={payment.open} onEditDetails={details.open} />
        <SectionErrorBoundary>
          <InvoicesSection />
        </SectionErrorBoundary>
        {billing.plan === "pro" && billing.status !== "canceling" && (
          <ActionRow
            title="Cancel Pro"
            description={`Keep Pro until ${billing.renewsAt ? formatLongDate(billing.renewsAt) : "the period ends"}, then move to Free.`}
            action={
              <PermissionButton permission="billing:manage" danger onClick={cancelPlan}>
                Cancel Pro
              </PermissionButton>
            }
          />
        )}
      </SettingsFrame>
      <Suspense fallback={null}>
        {payment.hasOpened && <UpdatePaymentModal open={payment.isOpen} billing={billing} onClose={payment.close} />}
        {details.hasOpened && <BillingDetailsModal open={details.isOpen} billing={billing} onClose={details.close} />}
      </Suspense>
    </div>
  );
}

function BillingAlert({ billing, onUpdateCard }: { billing: OrgBilling; onUpdateCard: () => void }) {
  const { orgSlug = "" } = useParams();
  const warning = limitWarning(billing);

  if (billing.status === "past_due") {
    return (
      <Alert
        type="error"
        showIcon
        title="Your last payment failed"
        description="We'll retry in 3 days. Update your card to keep Pro."
        action={
          <PermissionButton permission="billing:manage" size="small" onClick={onUpdateCard}>
            Update card
          </PermissionButton>
        }
      />
    );
  }
  if (!warning) return null;
  return (
    <Alert
      type={warning.level === "at" ? "error" : "warning"}
      showIcon
      title={warning.title}
      description={warning.description}
      action={<UpgradeButton orgSlug={orgSlug} />}
    />
  );
}
