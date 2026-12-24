import { Radio } from "antd";
import { formatCents } from "@/lib/billing";
import { PRO_PRICE_CENTS } from "@/lib/plans";
import type { BillingCycle } from "@/types/billing";

const { monthly, yearly } = PRO_PRICE_CENTS;

const CYCLES: { value: BillingCycle; label: string; note: string }[] = [
  { value: "monthly", label: "Monthly", note: `${formatCents(monthly * 12)} over a year` },
  {
    value: "yearly",
    label: "Yearly",
    note: `${formatCents(yearly / 12)} a month, saves ${formatCents(monthly * 12 - yearly)}`,
  },
];

type CyclePickerProps = { value: BillingCycle; isDisabled: boolean; onChange: (cycle: BillingCycle) => void };

export function CyclePicker({ value, isDisabled, onChange }: CyclePickerProps) {
  return (
    <Radio.Group
      aria-label="Billing cycle"
      value={value}
      disabled={isDisabled}
      onChange={(event) => onChange(event.target.value)}
      className="w-full divide-y divide-line overflow-hidden rounded-lg border border-line text-sm"
    >
      {CYCLES.map((cycle) => (
        <label
          key={cycle.value}
          className={`flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors ${cycle.value === value ? "bg-hover" : "hover:bg-hover/50"}`}
        >
          <Radio value={cycle.value} className="mr-0!" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="font-medium text-ink">{cycle.label}</span>
            <span className="text-xs text-muted">{cycle.note}</span>
          </span>
          <span className="font-mono text-ink">{formatCents(PRO_PRICE_CENTS[cycle.value])}</span>
        </label>
      ))}
    </Radio.Group>
  );
}
