import { LuCircleCheck, LuSiren } from "react-icons/lu";
import { Button } from "antd";
import { EmptyState } from "@/components/ui/EmptyState";
import { useIncidentFilters } from "@/hooks/useIncidentFilters";
import { plural } from "@/lib/format";
import { daysSinceLastIncident } from "@/lib/incidents";
import type { Incident } from "@/types/incident";

export function IncidentsEmptyState({ incidents, now }: { incidents: Incident[]; now: number }) {
  const { tab, hasFilters, setTab, clear } = useIncidentFilters();

  if (hasFilters) return <EmptyState icon={<LuSiren />} title="No incidents match these filters" onClear={clear} />;
  if (tab === "resolved") return <EmptyState icon={<LuSiren />} title="No resolved incidents yet" />;

  const quietDays = daysSinceLastIncident(incidents, now);
  return (
    <EmptyState
      icon={<LuCircleCheck />}
      title={quietDays ? `No open incidents for ${plural(quietDays, "day")}` : "No open incidents"}
      action={incidents.length > 0 && <Button onClick={() => setTab("resolved")}>View resolved incidents</Button>}
    />
  );
}
