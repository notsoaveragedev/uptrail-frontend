import { ToneIcon } from "@/components/public-status/ToneIcon";
import { TONE_TEXT } from "@/lib/status";
import { OVERALL_STATUS_LABELS, OVERALL_STATUS_TONE } from "@/lib/statusTheme";
import type { OverallStatus } from "@/types/statusPage";

export function OverallStatusLabel({ status }: { status: OverallStatus }) {
  const tone = OVERALL_STATUS_TONE[status];
  return (
    <span className={`flex items-center gap-1.5 whitespace-nowrap ${TONE_TEXT[tone]}`}>
      <ToneIcon tone={tone} />
      {OVERALL_STATUS_LABELS[status]}
    </span>
  );
}
