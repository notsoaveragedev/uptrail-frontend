import { useState } from "react";
import { StreamAxis } from "@/components/overview/stream/StreamAxis";
import { projectHealth, type ProjectHealth } from "@/lib/projects";
import type { Monitor } from "@/types/monitor";
import type { Project } from "@/types/project";
import { ProjectRow } from "./ProjectRow";

type ProjectListProps = {
  projects: Project[];
  monitors: Monitor[];
  health: Map<string, ProjectHealth>;
  onTag: (tag: string) => void;
  onEdit: (project: Project) => void;
};

export function ProjectList({ projects, monitors, health, onTag, onEdit }: ProjectListProps) {
  const [isPaused, setIsPaused] = useState(false);

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-card">
      <ul className="divide-y divide-line">
        {projects.map((project) => (
          <ProjectRow
            key={project.id}
            project={project}
            monitors={monitors.filter((monitor) => monitor.project === project.slug)}
            health={health.get(project.slug) ?? projectHealth(project.slug, [], [])}
            isPaused={isPaused}
            onTag={onTag}
            onEdit={() => onEdit(project)}
          />
        ))}
      </ul>
      <StreamAxis
        isPaused={isPaused}
        onToggle={() => setIsPaused(!isPaused)}
        className="grid-cols-[8rem_1fr] lg:grid-cols-[20rem_minmax(0,1fr)]"
      />
    </div>
  );
}
