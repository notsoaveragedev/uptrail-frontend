import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { LuActivity } from "react-icons/lu";
import { useParams } from "react-router";
import { incidentsQuery } from "@/api/incidents";
import { monitorsQuery } from "@/api/monitors";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { UptimeStrip } from "@/components/monitors/UptimeStrip";
import { CheckStream } from "@/components/overview/stream/CheckStream";
import { MonitorWall } from "@/components/projects/MonitorWall";
import { ProjectIncidentsCard } from "@/components/projects/ProjectIncidentsCard";
import { ProjectKpis } from "@/components/projects/ProjectKpis";
import { ProjectMaintenanceCard } from "@/components/projects/ProjectMaintenanceCard";
import { Can } from "@/components/rbac/Can";
import { EmptyState } from "@/components/ui/EmptyState";
import { LinkButton } from "@/components/ui/LinkButton";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import { useNow } from "@/hooks/useNow";
import { paths } from "@/lib/paths";
import { projectHealth, projectUptimeDays } from "@/lib/projects";

const STRIP_DAYS = 90;
const KPI_DAYS = 30;

export function ProjectOverviewPage() {
  const { orgSlug = "", projectSlug = "" } = useParams();
  const now = useNow(60_000);
  const [isPaused, setIsPaused] = useState(false);
  const { data: allMonitors } = useQuery(monitorsQuery(orgSlug));
  const { data: allIncidents } = useQuery(incidentsQuery(orgSlug));
  if (!allMonitors || !allIncidents) return <SkeletonBlock className="h-120" />;

  const monitors = allMonitors.filter((monitor) => monitor.project === projectSlug);
  const incidents = allIncidents.filter((incident) => incident.project === projectSlug);
  const days = projectUptimeDays(projectSlug, incidents, STRIP_DAYS, now);

  if (monitors.length === 0) {
    return (
      <div className="rounded-lg border border-line bg-card">
        <EmptyState
          icon={<LuActivity />}
          title="No monitors in this project yet"
          description="Add a URL and Uptrail checks it from three regions."
          action={
            <Can permission="monitor:create">
              <LinkButton to={paths.monitorNew(orgSlug, { project: projectSlug })}>New monitor</LinkButton>
            </Can>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-lg border border-line bg-card">
        <SectionErrorBoundary>
          <ProjectKpis
            health={projectHealth(projectSlug, monitors, incidents)}
            monitors={monitors}
            incidentDays={days.slice(-KPI_DAYS).filter((day) => day.incidents > 0).length}
            incidentCount={incidents.length}
          />
          <section aria-label="Daily uptime" className="border-t border-line px-5 py-4">
            <UptimeStrip days={days} label={`Daily uptime, last ${STRIP_DAYS} days`} className="h-8" />
            <p className="mt-2 flex justify-between text-xs text-subtle">
              <span>{STRIP_DAYS} days ago</span>
              <span>Today</span>
            </p>
          </section>
          <CheckStream project={projectSlug} isPaused={isPaused} onToggle={() => setIsPaused(!isPaused)} />
        </SectionErrorBoundary>
      </div>

      <SectionErrorBoundary>
        <MonitorWall monitors={monitors} projectSlug={projectSlug} />
      </SectionErrorBoundary>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <SectionErrorBoundary>
          <ProjectIncidentsCard incidents={incidents} projectSlug={projectSlug} />
        </SectionErrorBoundary>
        <SectionErrorBoundary>
          <ProjectMaintenanceCard projectSlug={projectSlug} now={now} />
        </SectionErrorBoundary>
      </div>
    </div>
  );
}
