import { Alert, Button } from "antd";
import { useParams } from "react-router";
import { useUpgradePlan } from "@/api/billing";
import { CustomInput } from "@/components/ui/CustomInput";
import { useForm } from "@/hooks/useForm";
import { formatCents, isDeclinedTestCard, testCard, toPaymentMethod, type CardValues } from "@/lib/billing";
import { PRO_PRICE_CENTS } from "@/lib/plans";
import { checkoutSchema } from "@/lib/schemas";
import type { BillingCycle, Invoice, OrgBilling } from "@/types/billing";
import { CardFields } from "./CardFields";
import { CountryField } from "./CountryField";
import { CyclePicker } from "./CyclePicker";

type CheckoutFormProps = {
  billing: OrgBilling;
  cycle: BillingCycle;
  card: CardValues;
  onCycleChange: (cycle: BillingCycle) => void;
  onCardChange: (card: CardValues) => void;
  onPaid: (invoice: Invoice, billingEmail: string) => void;
};

export function CheckoutForm({ billing, cycle, card, onCycleChange, onCardChange, onPaid }: CheckoutFormProps) {
  const { orgSlug = "" } = useParams();
  const upgrade = useUpgradePlan(orgSlug);

  const { formProps, fieldErrors, setFieldErrors, formError, isPending } = useForm({
    schema: checkoutSchema,
    onSubmit: async ({ cardNumber, expiry, billingEmail, country }) => {
      if (isDeclinedTestCard(cardNumber)) {
        throw new Error("Your card was declined. Try another card or contact your bank.");
      }
      const paymentMethod = toPaymentMethod(cardNumber, expiry);
      const { invoice } = await upgrade.mutateAsync({ cycle, paymentMethod, billingEmail, country });
      onPaid(invoice, billingEmail);
    },
  });

  function fillTestCard() {
    onCardChange(testCard());
    setFieldErrors({});
  }

  return (
    <form {...formProps} className="flex min-w-0 flex-col divide-y divide-line">
      <section aria-labelledby="checkout-cycle" className="flex flex-col gap-4 p-4 md:p-5">
        <h2 id="checkout-cycle" className="font-medium text-ink">
          How often to pay
        </h2>
        <CyclePicker value={cycle} isDisabled={isPending} onChange={onCycleChange} />
      </section>
      <section aria-labelledby="checkout-card" className="flex flex-col gap-4 p-4 md:p-5">
        <h2 id="checkout-card" className="font-medium text-ink">
          Card
        </h2>
        <CardFields
          card={card}
          errors={fieldErrors}
          onChange={(changes) => onCardChange({ ...card, ...changes })}
          onUseTestCard={fillTestCard}
        />
      </section>
      <section aria-labelledby="checkout-receipt" className="flex flex-col gap-4 p-4 md:p-5">
        <h2 id="checkout-receipt" className="font-medium text-ink">
          Where to send receipts
        </h2>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <CustomInput
            label="Billing email"
            name="billingEmail"
            type="email"
            defaultValue={billing.billingEmail}
            error={fieldErrors.billingEmail}
          />
          <CountryField defaultValue={billing.address.country} error={fieldErrors.country} />
        </div>
      </section>
      <div className="flex flex-col gap-4 p-4 md:px-5">
        {formError && <Alert type="error" showIcon title={formError} />}
        <Button type="primary" size="large" htmlType="submit" loading={isPending} className="w-full">
          {isPending ? "Processing payment" : `Pay ${formatCents(PRO_PRICE_CENTS[cycle])}`}
        </Button>
      </div>
    </form>
  );
}
