import { Button } from "antd";
import { CustomInput } from "@/components/ui/CustomInput";
import { formatExpiryInput, groupCardNumber, type CardValues } from "@/lib/billing";

type CardFieldsProps = {
  card: CardValues;
  errors: Partial<Record<keyof CardValues, string>>;
  onChange: (changes: Partial<CardValues>) => void;
  onUseTestCard: () => void;
};

export function CardFields({ card, errors, onChange, onUseTestCard }: CardFieldsProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-md border border-line bg-panel px-3 py-2">
        <p className="text-xs text-muted">This is a demo. Nothing is charged, so don't enter a real card.</p>
        <Button size="small" onClick={onUseTestCard}>
          Use test card
        </Button>
      </div>
      <CustomInput
        label="Card number"
        name="cardNumber"
        inputMode="numeric"
        autoComplete="off"
        placeholder="4242 4242 4242 4242"
        value={card.cardNumber}
        onChange={(event) => onChange({ cardNumber: groupCardNumber(event.target.value) })}
        className="font-mono"
        error={errors.cardNumber}
      />
      <div className="grid grid-cols-2 items-start gap-4">
        <CustomInput
          label="Expiry"
          name="expiry"
          inputMode="numeric"
          autoComplete="off"
          placeholder="MM/YY"
          value={card.expiry}
          onChange={(event) => onChange({ expiry: formatExpiryInput(event.target.value) })}
          className="font-mono"
          error={errors.expiry}
        />
        <CustomInput
          label="CVC"
          name="cvc"
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          placeholder="123"
          value={card.cvc}
          onChange={(event) => onChange({ cvc: event.target.value })}
          className="font-mono"
          error={errors.cvc}
        />
      </div>
      <CustomInput
        label="Name on card"
        name="cardName"
        autoComplete="off"
        value={card.cardName}
        onChange={(event) => onChange({ cardName: event.target.value })}
        error={errors.cardName}
      />
    </div>
  );
}
