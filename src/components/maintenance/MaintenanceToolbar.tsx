import { Button, Segmented } from "antd";
import { LuCalendar, LuList, LuPlus } from "react-icons/lu";
import { FacetFilter } from "@/components/monitors-list/FacetFilter";
import { Can } from "@/components/rbac/Can";
import { ListTabs } from "@/components/ui/ListTabs";
import { ResetFiltersButton } from "@/components/ui/ResetFiltersButton";
import { ToolbarDivider } from "@/components/ui/ToolbarDivider";
import { ToolbarSearch } from "@/components/ui/ToolbarSearch";
import { useMaintenanceFilters } from "@/hooks/useMaintenanceFilters";
import { useProjectOptions } from "@/hooks/useProject";
import { countBy } from "@/lib/list";
import { filterMaintenance, MAINTENANCE_TAB_LABELS, MAINTENANCE_TABS } from "@/lib/maintenance";
import type { MaintenanceWindow } from "@/types/maintenance";

type MaintenanceToolbarProps = { windows: MaintenanceWindow[]; now: number; onCreate: () => void };

export function MaintenanceToolbar({ windows, now, onCreate }: MaintenanceToolbarProps) {
  const projectOptions = useProjectOptions();
  const { filters, hasFilters, setParam, setTab, setView, clear } = useMaintenanceFilters();
  const projectCounts = countBy(windows, (entry) => entry.project);

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
      {filters.view === "list" && (
        <>
          <ListTabs
            label="Maintenance status"
            value={filters.tab}
            onChange={setTab}
            tabs={MAINTENANCE_TABS.map((tab) => ({
              value: tab,
              label: MAINTENANCE_TAB_LABELS[tab],
              count: filterMaintenance(windows, filters, tab, now).length,
            }))}
          />
          <span className="max-sm:hidden">
            <ToolbarDivider />
          </span>
        </>
      )}
      <FacetFilter
        label="Project"
        selected={filters.projects}
        onChange={(values) => setParam("project", values)}
        options={projectOptions.map((project) => ({ ...project, count: projectCounts[project.value] }))}
      />
      <ResetFiltersButton isVisible={hasFilters} onClick={clear} />
      <Segmented
        aria-label="View"
        className="ml-auto"
        value={filters.view}
        onChange={setView}
        options={[
          { value: "list", icon: <LuList />, title: "List" },
          { value: "calendar", icon: <LuCalendar />, title: "Calendar" },
        ]}
      />
      <ToolbarSearch
        label="Search maintenance"
        placeholder="Search by title"
        value={filters.query}
        onChange={(value) => setParam("q", value)}
        className="max-sm:w-full"
      />
      <Can permission="monitor:update">
        <Button type="primary" icon={<LuPlus />} onClick={onCreate} className="max-sm:w-full">
          Schedule maintenance
        </Button>
      </Can>
    </div>
  );
}
