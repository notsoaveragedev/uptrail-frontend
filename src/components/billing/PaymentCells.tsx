import type { ReactNode } from "react";
import { PermissionButton } from "@/components/rbac/PermissionButton";
import { Fact } from "@/components/ui/Fact";
import { cardExpiry, cardLabel } from "@/lib/billing";
import type { OrgBilling } from "@/types/billing";

type PaymentCellsProps = { billing: OrgBilling; onUpdateCard: () => void; onEditDetails: () => void };

export function PaymentCells({ billing, onUpdateCard, onEditDetails }: PaymentCellsProps) {
  const { paymentMethod, taxId } = billing;

  return (
    <div className="grid gap-px bg-line lg:grid-cols-2">
      <InfoCell
        title="Payment method"
        action={
          paymentMethod && (
            <PermissionButton permission="billing:manage" size="small" onClick={onUpdateCard}>
              Update card
            </PermissionButton>
          )
        }
      >
        {paymentMethod ? (
          <dl className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-2.5">
            <Fact label="Card">{cardLabel(paymentMethod)}</Fact>
            <Fact label="Expires">
              <span className="font-mono">{cardExpiry(paymentMethod)}</span>
            </Fact>
          </dl>
        ) : (
          <p className="text-muted">No card on file. You'll add one when you upgrade.</p>
        )}
      </InfoCell>
      <InfoCell
        title="Billing details"
        action={
          <PermissionButton permission="billing:manage" size="small" onClick={onEditDetails}>
            Edit details
          </PermissionButton>
        }
      >
        <dl className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-2.5 [&_dd]:wrap-anywhere">
          <Fact label="Billing email">{billing.billingEmail}</Fact>
          <Fact label="Company">{billing.address.company}</Fact>
          <Fact label="Address">{addressText(billing.address)}</Fact>
          <Fact label="Tax ID">
            {taxId ? (
              <span className="font-mono">
                {taxId.type} {taxId.value}
              </span>
            ) : (
              <span className="text-muted">None</span>
            )}
          </Fact>
        </dl>
      </InfoCell>
    </div>
  );
}

function addressText({ line1, city, postalCode, country }: OrgBilling["address"]) {
  return [line1, [city, postalCode].filter(Boolean).join(" "), country].filter(Boolean).join(", ");
}

function InfoCell({ title, action, children }: { title: string; action: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 bg-card p-4 md:p-5">
      <div className="flex min-h-6 items-center justify-between gap-3">
        <h3 className="font-medium text-ink">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}
