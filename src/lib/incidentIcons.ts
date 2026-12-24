import type { IconType } from "react-icons";
import {
  LuBellRing,
  LuCheckCheck,
  LuCircleCheck,
  LuCircleX,
  LuCrosshair,
  LuEye,
  LuRefreshCw,
  LuSearch,
  LuSiren,
  LuUserRound,
} from "react-icons/lu";
import type { IncidentStatus, TimelineEvent } from "@/types/incident";

export const INCIDENT_STATUS_ICONS: Record<IncidentStatus, IconType> = {
  investigating: LuSearch,
  identified: LuCrosshair,
  monitoring: LuEye,
  resolved: LuCircleCheck,
};

export const EVENT_ICONS: Record<TimelineEvent, IconType> = {
  declared: LuSiren,
  monitor_down: LuCircleX,
  alert_sent: LuBellRing,
  acknowledged: LuCheckCheck,
  status_changed: LuRefreshCw,
  note: LuUserRound,
  recovered: LuCircleCheck,
};

export const EVENT_TONE: Record<TimelineEvent, string> = {
  declared: "text-down",
  monitor_down: "text-down",
  alert_sent: "text-muted",
  acknowledged: "text-maintenance",
  status_changed: "text-muted",
  note: "text-muted",
  recovered: "text-up",
};
