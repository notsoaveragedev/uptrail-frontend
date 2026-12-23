import { useQuery } from "@tanstack/react-query";
import { Breadcrumb, Button, Tabs, Tag } from "antd";
import { useState } from "react";
import { LuPlus } from "react-icons/lu";
import { Link, Outlet, useLocation, useNavigate, useParams } from "react-router";
import { incidentsQuery } from "@/api/incidents";
import { membersQuery } from "@/api/members";
import { monitorsQuery } from "@/api/monitors";
import { projectsQuery } from "@/api/projects";
import { ProjectMenu } from "@/components/projects/ProjectMenu";
import { ProjectModal } from "@/components/projects/ProjectModal";
import { ProjectStatus } from "@/components/projects/ProjectStatus";
import { Can } from "@/components/rbac/Can";
import { TabLabel } from "@/components/ui/TabLabel";
import { PageHeader } from "@/components/ui/PageHeader";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import { useProject } from "@/hooks/useProject";
import { paths } from "@/lib/paths";
import { PROJECT_TABS, projectHealth, projectTags } from "@/lib/projects";
import { InAppNotFoundPage } from "@/pages/NotFoundPage";
import type { Project } from "@/types/project";

export function ProjectLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { orgSlug = "", projectSlug = "" } = useParams();
  const { project, isPending } = useProject();
  const { data: projects = [] } = useQuery(projectsQuery(orgSlug));
  const [editing, setEditing] = useState<Project>();
  const { data: monitors = [] } = useQuery(monitorsQuery(orgSlug));
  const { data: incidents = [] } = useQuery(incidentsQuery(orgSlug));
  const { data: members = [] } = useQuery(membersQuery(orgSlug));

  if (!isPending && !project) return <InAppNotFoundPage />;

  const health = projectHealth(projectSlug, monitors, incidents);
  const base = paths.project(orgSlug, projectSlug);
  const activeTab = PROJECT_TABS.find((tab) => pathname.startsWith(`${base}/${tab.key}`))?.key ?? "overview";
  const counts: Record<string, number> = {
    monitors: health.total,
    incidents: incidents.filter((incident) => incident.project === projectSlug).length,
    access: members.length,
  };

  return (
    <div className="flex flex-col gap-4">
      <title>{`${project?.name ?? "Project"} · Uptrail`}</title>
      <Breadcrumb
        className="-mb-2 text-xs"
        items={[{ title: <Link to={paths.projects(orgSlug)}>Projects</Link> }, { title: project?.name ?? "…" }]}
      />
      {project ? (
        <PageHeader
          title={project.name}
          meta={
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <ProjectStatus health={health} />
              {project.description && <span className="text-pretty">{project.description}</span>}
              {project.tags.length > 0 && (
                <span className="flex gap-1">
                  {project.tags.map((tag) => (
                    <Tag key={tag} className="m-0">
                      {tag}
                    </Tag>
                  ))}
                </span>
              )}
            </div>
          }
          actions={
            <>
              <Can permission="monitor:create">
                <Button
                  type="primary"
                  icon={<LuPlus />}
                  onClick={() => navigate(paths.monitorNew(orgSlug, { project: projectSlug }))}
                >
                  New monitor
                </Button>
              </Can>
              <ProjectMenu
                project={project}
                onEdit={() => setEditing(project)}
                onDeleted={() => navigate(paths.projects(orgSlug))}
              />
            </>
          }
        />
      ) : (
        <SkeletonBlock isInset className="h-14 w-96" />
      )}
      <Tabs
        activeKey={activeTab}
        onChange={(key) => navigate(paths.project(orgSlug, projectSlug, key))}
        items={PROJECT_TABS.map((tab) => ({
          key: tab.key,
          label: <TabLabel label={tab.label} count={counts[tab.key]} isMuted={tab.key !== activeTab} />,
        }))}
        className="-mb-4"
      />
      {project && <Outlet />}
      <ProjectModal
        project={editing}
        projects={projects}
        tagOptions={projectTags(projects)}
        onClose={() => setEditing(undefined)}
      />
    </div>
  );
}
