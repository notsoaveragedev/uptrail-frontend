import { LuChevronDown, LuChevronsUp, LuChevronUp } from "react-icons/lu";
import { SEVERITY_LABELS, SEVERITY_TONE } from "@/lib/alerts";
import { TONE_TEXT } from "@/lib/status";
import type { Severity } from "@/types/alerts";

const ICONS = { minor: LuChevronDown, major: LuChevronUp, critical: LuChevronsUp };

export function SeverityLabel({ severity }: { severity: Severity }) {
  const Icon = ICONS[severity];
  return (
    <span className={`flex shrink-0 items-center gap-0.5 text-xs font-medium ${TONE_TEXT[SEVERITY_TONE[severity]]}`}>
      <Icon aria-hidden className="size-3.5" />
      {SEVERITY_LABELS[severity]}
    </span>
  );
}
