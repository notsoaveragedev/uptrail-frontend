import type { ReactNode } from "react";
import { LuCircleCheck } from "react-icons/lu";
import { cardLabel, formatCents, isLuhnValid, nextRenewalAt, toPaymentMethod } from "@/lib/billing";
import { formatLongDate } from "@/lib/format";
import { PRO_PRICE_CENTS } from "@/lib/plans";
import type { BillingCycle, Invoice } from "@/types/billing";

type CheckoutReceiptProps = {
  orgName: string;
  cycle: BillingCycle;
  cardNumber: string;
  invoice: Invoice | null;
  now: number;
};

export function CheckoutReceipt({ orgName, cycle, cardNumber, invoice, now }: CheckoutReceiptProps) {
  const start = invoice?.periodStart ?? now;
  const end = invoice?.periodEnd ?? nextRenewalAt(cycle, now);
  const total = formatCents(invoice?.amountCents ?? PRO_PRICE_CENTS[cycle]);

  return (
    <aside aria-label="Receipt" className="border-line bg-panel max-lg:border-t lg:border-l">
      <div className="flex flex-col gap-5 p-4 md:p-5 lg:sticky lg:top-0">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-medium text-ink">Receipt</h2>
          <span className="font-mono text-xs text-muted">{invoice?.number ?? "Not paid yet"}</span>
        </div>
        <dl className="flex flex-col gap-3">
          <ReceiptLine label="For">{orgName}</ReceiptLine>
          <ReceiptLine label="Plan">Pro, {cycle}</ReceiptLine>
          <ReceiptLine label="From">{formatLongDate(start)}</ReceiptLine>
          <ReceiptLine label="To">{formatLongDate(end)}</ReceiptLine>
          <ReceiptLine label="Card">
            {isLuhnValid(cardNumber) ? (
              cardLabel(toPaymentMethod(cardNumber, ""))
            ) : (
              <span className="text-muted">Not entered</span>
            )}
          </ReceiptLine>
        </dl>
        <div className="flex items-baseline justify-between gap-3 border-t border-line-strong pt-4">
          <span className="font-medium text-ink">{invoice ? "Paid today" : "Due today"}</span>
          <span className="display text-title text-ink">{total}</span>
        </div>
        {invoice ? (
          <p className="flex items-center gap-2 font-medium text-up">
            <LuCircleCheck aria-hidden className="size-4" />
            Payment received
          </p>
        ) : (
          <p className="text-xs text-muted">
            Renews on {formatLongDate(end)} for {total}. Cancel before then and you keep Pro until that day.
          </p>
        )}
      </div>
    </aside>
  );
}

function ReceiptLine({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="text-muted">{label}</dt>
      <span aria-hidden className="min-w-4 flex-1 border-b border-dotted border-line-strong" />
      <dd className="min-w-0 truncate text-ink">{children}</dd>
    </div>
  );
}
