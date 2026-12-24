import { COMPONENT_STATUS_LABELS, COMPONENT_STATUS_TONE } from "@/lib/publicStatus";
import { TONE_TEXT } from "@/lib/status";
import type { ComponentStatus } from "@/types/statusPage";
import { ToneIcon } from "./ToneIcon";

export function ComponentStatusLabel({ status }: { status: ComponentStatus }) {
  const tone = COMPONENT_STATUS_TONE[status];
  return (
    <span className={`flex items-center gap-1.5 whitespace-nowrap ${TONE_TEXT[tone]}`}>
      <ToneIcon tone={tone} />
      {COMPONENT_STATUS_LABELS[status]}
    </span>
  );
}
