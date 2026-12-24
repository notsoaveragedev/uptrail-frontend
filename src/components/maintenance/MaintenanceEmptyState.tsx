import { Button } from "antd";
import { LuWrench } from "react-icons/lu";
import { EmptyState } from "@/components/ui/EmptyState";
import { useMaintenanceFilters } from "@/hooks/useMaintenanceFilters";
import { MAINTENANCE_TAB_LABELS } from "@/lib/maintenance";

type MaintenanceEmptyStateProps = { hasWindows: boolean; onCreate: () => void };

export function MaintenanceEmptyState({ hasWindows, onCreate }: MaintenanceEmptyStateProps) {
  const { filters, hasFilters, clear } = useMaintenanceFilters();
  if (hasFilters) return <EmptyState icon={<LuWrench />} title="No windows match these filters" onClear={clear} />;
  if (hasWindows && filters.tab === "past") return <EmptyState icon={<LuWrench />} title="No past maintenance" />;

  return (
    <EmptyState
      icon={<LuWrench />}
      title={hasWindows ? `Nothing ${MAINTENANCE_TAB_LABELS[filters.tab].toLowerCase()}` : "No maintenance planned"}
      description="Alerts fire normally for every monitor."
      action={<Button onClick={onCreate}>Schedule maintenance</Button>}
    />
  );
}
