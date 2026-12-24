import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { membersQuery } from "@/api/members";
import { rolesQuery, useDeleteRoles, useSaveRole } from "@/api/roles";
import { AccessRulerHeader } from "@/components/access/AccessRulerHeader";
import { RowsSkeleton } from "@/components/settings/RowsSkeleton";
import { useConfirm } from "@/hooks/useConfirm";
import { useHoveredPermission } from "@/hooks/useHoveredPermission";
import { useToast } from "@/hooks/useToast";
import { expandPermissions, permissionTitle } from "@/lib/permissions";
import { ROLE_GRID } from "@/lib/roles";
import type { Role } from "@/types/rbac";
import { RoleRow } from "./RoleRow";
import { RolesToolbar } from "./RolesToolbar";

type RolesExplorerProps = { onClone: (role: Role) => void; onCreate: () => void };

export function RolesExplorer({ onClone, onCreate }: RolesExplorerProps) {
  const { orgSlug = "" } = useParams();
  const toast = useToast();
  const confirm = useConfirm();
  const deleteRoles = useDeleteRoles(orgSlug);
  const saveRole = useSaveRole(orgSlug);
  const { data: roles } = useQuery(rolesQuery(orgSlug));
  const { data: members } = useQuery(membersQuery(orgSlug));
  const { hovered, hoverProps } = useHoveredPermission();

  async function remove(role: Role) {
    const isConfirmed = await confirm({
      title: `Delete ${role.name}?`,
      description: "No one has this role, so nobody loses access.",
      confirmLabel: "Delete role",
      isDanger: true,
    });
    if (!isConfirmed) return;
    deleteRoles.mutate([role.id]);
    toast.success(`${role.name} deleted`, undefined, { label: "Undo", onClick: () => saveRole.mutate(role) });
  }

  if (!roles || !members) {
    return (
      <>
        <RolesToolbar roles={[]} readout={null} onCreate={onCreate} />
        <RowsSkeleton rows={7} rowClassName="h-16" />
      </>
    );
  }

  const groups = [
    { label: "Built-in", roles: roles.filter((role) => role.isSystem) },
    { label: "Custom", roles: roles.filter((role) => !role.isSystem) },
  ];

  return (
    <div {...hoverProps}>
      <RolesToolbar roles={roles} readout={hovered && permissionReadout(hovered, roles)} onCreate={onCreate} />
      <div
        className={`grid items-center gap-x-6 border-b border-line bg-panel px-4 pt-2.5 pb-2 text-xs font-medium text-muted max-md:hidden ${ROLE_GRID}`}
      >
        <span>Role</span>
        <AccessRulerHeader />
        <span>Members</span>
        <span className="max-xl:hidden">Updated</span>
      </div>
      {groups.map((group) => (
        <section
          key={group.label}
          aria-label={`${group.label} roles`}
          className="not-last:border-b not-last:border-line"
        >
          <h3 className="border-b border-line bg-panel px-4 py-1.5 text-xs font-medium text-muted">{group.label}</h3>
          {group.roles.length === 0 ? (
            <p className="px-4 py-6 text-muted">
              No custom roles yet. Built-in roles cover most teams; make one for on-call engineers or client access.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {group.roles.map((role) => (
                <RoleRow
                  key={role.id}
                  role={role}
                  members={members}
                  activeKey={hovered}
                  delayMs={roles.indexOf(role) * 20}
                  onClone={onClone}
                  onDelete={remove}
                />
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

function permissionReadout(permission: string, roles: Role[]) {
  const holders = roles.filter((role) => expandPermissions(role.permissions).has(permission)).map((role) => role.name);
  return `${permissionTitle(permission)}: ${holders.join(", ") || "nobody"}`;
}
