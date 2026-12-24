import { useQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { useParams } from "react-router";
import { monitorsQuery } from "@/api/monitors";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import { useMaintenanceFilters } from "@/hooks/useMaintenanceFilters";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { lazyComponent } from "@/lib/lazyPage";
import { filterMaintenance, maintenancePhase } from "@/lib/maintenance";
import type { MaintenanceWindow } from "@/types/maintenance";
import { ActiveMaintenance } from "./ActiveMaintenance";
import { MaintenanceEmptyState } from "./MaintenanceEmptyState";
import { MaintenanceList } from "./MaintenanceList";
import type { WindowHandlers } from "./MaintenanceMenu";
import { MaintenanceSkeleton } from "./MaintenanceSkeleton";
import { MaintenanceTable } from "./MaintenanceTable";
import { MaintenanceToolbar } from "./MaintenanceToolbar";

const MaintenanceCalendar = lazyComponent(
  () => import("@/components/maintenance/MaintenanceCalendar"),
  "MaintenanceCalendar",
);

type MaintenanceExplorerProps = WindowHandlers & {
  windows: MaintenanceWindow[] | undefined;
  now: number;
  onCreate: (day?: number) => void;
};

export function MaintenanceExplorer({ windows, now, onCreate, onEdit, onDuplicate }: MaintenanceExplorerProps) {
  const all = windows ?? [];

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-card">
      <MaintenanceToolbar windows={all} now={now} onCreate={() => onCreate()} />
      {all
        .filter((entry) => maintenancePhase(entry, now) === "active")
        .map((entry) => (
          <ActiveMaintenance key={entry.id} entry={entry} now={now} />
        ))}
      <SectionErrorBoundary>
        {windows ? (
          <MaintenanceContent
            windows={windows}
            now={now}
            onCreate={onCreate}
            onEdit={onEdit}
            onDuplicate={onDuplicate}
          />
        ) : (
          <MaintenanceSkeleton />
        )}
      </SectionErrorBoundary>
    </div>
  );
}

type MaintenanceContentProps = MaintenanceExplorerProps & { windows: MaintenanceWindow[] };

function MaintenanceContent({ windows, now, onCreate, onEdit, onDuplicate }: MaintenanceContentProps) {
  const { orgSlug = "" } = useParams();
  const { data: monitors = [] } = useQuery(monitorsQuery(orgSlug));
  const isPhone = useMediaQuery("(max-width: 767px)");
  const { filters } = useMaintenanceFilters();

  if (filters.view === "calendar") {
    return (
      <Suspense fallback={<SkeletonBlock className="m-4 h-160" />}>
        <MaintenanceCalendar
          windows={filterMaintenance(windows, filters, null, now)}
          now={now}
          isPhone={isPhone}
          onOpen={onEdit}
          onCreate={onCreate}
        />
      </Suspense>
    );
  }

  const visible = filterMaintenance(windows, filters, filters.tab, now);
  if (visible.length === 0) {
    return <MaintenanceEmptyState hasWindows={windows.length > 0} onCreate={() => onCreate()} />;
  }

  const shared = { windows: visible, allWindows: windows, phase: filters.tab, now, onEdit, onDuplicate };
  return isPhone ? (
    <MaintenanceList key={filters.tab} {...shared} />
  ) : (
    <MaintenanceTable key={filters.tab} {...shared} monitors={monitors} />
  );
}
