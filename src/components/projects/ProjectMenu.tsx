import { Button, Dropdown, type MenuProps } from "antd";
import { LuEllipsis, LuPencil, LuTrash2 } from "react-icons/lu";
import { usePermission } from "@/hooks/usePermission";
import type { Project } from "@/types/project";
import { useDeleteProjectFlow } from "./useDeleteProjectFlow";

type ProjectMenuProps = { project: Project; onEdit: () => void; onDeleted?: () => void };

export function ProjectMenu({ project, onEdit, onDeleted }: ProjectMenuProps) {
  const canUpdate = usePermission("project:update").allowed;
  const canDelete = usePermission("project:delete").allowed;
  const deleteProject = useDeleteProjectFlow();
  if (!canUpdate && !canDelete) return null;

  const items: MenuProps["items"] = [];
  if (canUpdate) items.push({ key: "edit", icon: <LuPencil />, label: "Edit details", onClick: onEdit });
  if (canDelete) items.push({ key: "delete", icon: <LuTrash2 />, danger: true, label: "Delete", onClick: remove });

  async function remove() {
    if (await deleteProject(project)) onDeleted?.();
  }

  return (
    <Dropdown trigger={["click"]} placement="bottomRight" menu={{ items }}>
      <Button type="text" aria-label={`More actions for ${project.name}`} icon={<LuEllipsis />} />
    </Dropdown>
  );
}
