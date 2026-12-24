import { Alert, Button, Modal } from "antd";
import { useState } from "react";
import { useParams } from "react-router";
import { useSaveBilling } from "@/api/billing";
import { useForm } from "@/hooks/useForm";
import { useToast } from "@/hooks/useToast";
import { cardLabel, EMPTY_CARD, isDeclinedTestCard, testCard, toPaymentMethod } from "@/lib/billing";
import { formatLongDate } from "@/lib/format";
import { paymentCardSchema } from "@/lib/schemas";
import type { OrgBilling } from "@/types/billing";
import { CardFields } from "./CardFields";

type UpdatePaymentModalProps = {
  open: boolean;
  billing: OrgBilling;
  onClose: () => void;
};

export function UpdatePaymentModal({ open, billing, onClose }: UpdatePaymentModalProps) {
  return (
    <Modal open={open} onCancel={onClose} title="Update card" footer={null} destroyOnHidden width="28rem">
      <UpdatePaymentForm billing={billing} onClose={onClose} />
    </Modal>
  );
}

function UpdatePaymentForm({ billing, onClose }: Omit<UpdatePaymentModalProps, "open">) {
  const { orgSlug = "" } = useParams();
  const toast = useToast();
  const save = useSaveBilling(orgSlug);

  const [card, setCard] = useState(EMPTY_CARD);

  const { formProps, fieldErrors, setFieldErrors, formError, isPending } = useForm({
    schema: paymentCardSchema,
    onSubmit: async (values) => {
      if (isDeclinedTestCard(values.cardNumber)) throw new Error("Your card was declined. Try another card.");
      const paymentMethod = toPaymentMethod(values.cardNumber, values.expiry);
      await save.mutateAsync({
        paymentMethod,
        status: billing.status === "past_due" ? "active" : billing.status,
      });
      onClose();
      toast.success(
        "Card updated",
        billing.renewsAt && billing.status !== "canceling"
          ? `${cardLabel(paymentMethod)} will be charged on ${formatLongDate(billing.renewsAt)}.`
          : cardLabel(paymentMethod),
      );
    },
  });

  function fillTestCard() {
    setCard(testCard());
    setFieldErrors({});
  }

  return (
    <form {...formProps} className="flex flex-col gap-4 pt-2">
      {formError && <Alert type="error" showIcon title={formError} />}
      <CardFields
        card={card}
        errors={fieldErrors}
        onChange={(changes) => setCard({ ...card, ...changes })}
        onUseTestCard={fillTestCard}
      />
      <div className="flex justify-end gap-2">
        <Button onClick={onClose}>Cancel</Button>
        <Button type="primary" htmlType="submit" loading={isPending}>
          Save card
        </Button>
      </div>
    </form>
  );
}
