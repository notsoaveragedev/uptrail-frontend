import { Tag } from "antd";
import { useRef } from "react";
import { Link, useParams } from "react-router";
import { LatencyValue } from "@/components/monitors/LatencyValue";
import { UptimeValue } from "@/components/monitors/UptimeValue";
import { FleetGrid } from "@/components/overview/FleetGrid";
import { StreamLane } from "@/components/overview/stream/StreamLane";
import { StatCell } from "@/components/ui/StatCell";
import { useInView } from "@/hooks/useInView";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { paths } from "@/lib/paths";
import { worstFirst, type ProjectHealth } from "@/lib/projects";
import type { Monitor } from "@/types/monitor";
import type { Project } from "@/types/project";
import { ProjectMenu } from "./ProjectMenu";
import { ProjectStatus } from "./ProjectStatus";

type ProjectRowProps = {
  project: Project;
  monitors: Monitor[];
  health: ProjectHealth;
  isPaused: boolean;
  onTag: (tag: string) => void;
  onEdit: () => void;
};

export function ProjectRow({ project, monitors, health, isPaused, onTag, onEdit }: ProjectRowProps) {
  const { orgSlug = "" } = useParams();
  const laneRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(laneRef, { once: false, rootMargin: "0px" });
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const statuses = monitors.toSorted(worstFirst).map((monitor) => monitor.status);

  return (
    <li className="grid lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div className="flex flex-col items-start gap-2 border-line p-5 max-lg:border-b lg:border-r">
        <div className="flex w-full items-center gap-2.5">
          <h2 className="min-w-0 truncate text-md font-medium">
            <Link to={paths.project(orgSlug, project.slug)} className="text-ink hover:text-accent">
              {project.name}
            </Link>
          </h2>
          <ProjectStatus health={health} />
          <span className="-my-1 -mr-2 ml-auto">
            <ProjectMenu project={project} onEdit={onEdit} />
          </span>
        </div>
        <p className="line-clamp-2 text-pretty text-muted">{project.description || "No description."}</p>
        <div className="mt-auto flex flex-wrap gap-1 pt-2">
          {project.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              aria-label={`Filter by ${tag}`}
              onClick={() => onTag(tag)}
              className="cursor-pointer rounded-sm"
            >
              <Tag className="m-0 hover:border-line-strong">{tag}</Tag>
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-w-0 flex-col">
        <dl className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
          <StatCell label="Uptime 30d">
            <UptimeValue value={health.uptime30d} />
          </StatCell>
          <StatCell label="Avg response">
            {health.avgLatencyMs === null ? "—" : <LatencyValue ms={health.avgLatencyMs} />}
          </StatCell>
          <StatCell label="Monitors up">
            <span className="flex items-center justify-between gap-3">
              <span>
                {health.counts.up}
                <span className="ml-1 text-sm tracking-normal text-subtle">of {health.total}</span>
              </span>
              <FleetGrid statuses={statuses} />
            </span>
          </StatCell>
          <StatCell label="Open incidents">
            <Link
              to={paths.project(orgSlug, project.slug, "incidents")}
              aria-label={`${health.openIncidents} open incidents in ${project.name}`}
              className={
                health.openIncidents ? "text-down hover:text-down hover:underline" : "text-ink hover:text-accent"
              }
            >
              {health.openIncidents}
            </Link>
          </StatCell>
        </dl>
        <div ref={laneRef} className="stream-grid grid min-h-18 flex-1 border-t border-line">
          {monitors.length > 0 ? (
            <StreamLane
              monitors={monitors}
              isMoving={isInView && !isPaused && !prefersReducedMotion}
              isPaused={isPaused}
            />
          ) : (
            <p className="flex flex-wrap items-center gap-x-2 px-4 text-muted">
              No monitors yet.
              <Link to={paths.monitorNew(orgSlug, { project: project.slug })}>Add the first one</Link>
            </p>
          )}
        </div>
      </div>
    </li>
  );
}
