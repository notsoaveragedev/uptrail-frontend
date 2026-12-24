import type { IconType } from "react-icons";
import {
  LuActivity,
  LuBell,
  LuBuilding2,
  LuChartColumn,
  LuCreditCard,
  LuFolder,
  LuGlobe,
  LuKeyRound,
  LuScrollText,
  LuShieldCheck,
  LuSiren,
  LuUsers,
} from "react-icons/lu";

export const RESOURCE_ICONS: Record<string, IconType> = {
  project: LuFolder,
  monitor: LuActivity,
  dashboard: LuChartColumn,
  alert: LuBell,
  incident: LuSiren,
  statuspage: LuGlobe,
  member: LuUsers,
  role: LuShieldCheck,
  apikey: LuKeyRound,
  auditlog: LuScrollText,
  org: LuBuilding2,
  billing: LuCreditCard,
};
