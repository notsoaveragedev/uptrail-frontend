import type { IconType } from "react-icons";
import { LuCircleCheck, LuCirclePause, LuCircleX, LuTriangleAlert, LuWrench } from "react-icons/lu";
import { TONE_TEXT, type Tone } from "@/lib/status";

const ICONS: Record<Tone, IconType> = {
  up: LuCircleCheck,
  degraded: LuTriangleAlert,
  down: LuCircleX,
  paused: LuCirclePause,
  info: LuWrench,
};

export function ToneIcon({ tone, className = "size-3.5" }: { tone: Tone; className?: string }) {
  const Icon = ICONS[tone];
  return <Icon aria-hidden className={`shrink-0 ${TONE_TEXT[tone]} ${className}`} />;
}
