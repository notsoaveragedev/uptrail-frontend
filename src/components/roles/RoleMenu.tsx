import { useQuery } from "@tanstack/react-query";
import { Button, Dropdown, Tooltip } from "antd";
import { LuCopy, LuEllipsis, LuEye, LuPencil, LuTrash2 } from "react-icons/lu";
import { useNavigate, useParams } from "react-router";
import { invitationsQuery } from "@/api/members";
import { useCurrentRole } from "@/hooks/usePermission";
import { usePlan } from "@/hooks/usePlan";
import { plural } from "@/lib/format";
import { membersWithRole } from "@/lib/members";
import { paths } from "@/lib/paths";
import { canGrantRole } from "@/lib/permissions";
import type { Member } from "@/types/member";
import type { Role } from "@/types/rbac";

type RoleMenuProps = {
  role: Role;
  members: Member[];
  onClone: (role: Role) => void;
  onDelete: (role: Role) => void;
  className?: string;
};

export function RoleMenu({ role, members, onClone, onDelete, className }: RoleMenuProps) {
  const navigate = useNavigate();
  const { orgSlug = "" } = useParams();
  const { granted } = useCurrentRole();
  const { limits } = usePlan();
  const { data: invitations = [] } = useQuery(invitationsQuery(orgSlug));
  const canChange = granted.has("role:manage") && canGrantRole(granted, role).allowed;
  const canEdit = canChange && !role.isSystem && limits?.customRoles === true;
  const holders = membersWithRole(members, role.id).length;
  const invites = invitations.filter((invitation) => invitation.roleId === role.id).length;
  const blocker = holders
    ? `${plural(holders, "member")} have this role. Reassign them first.`
    : invites
      ? `${plural(invites, "open invite")} use this role. Revoke them first.`
      : null;

  return (
    <Dropdown
      trigger={["click"]}
      placement="bottomRight"
      menu={{
        items: [
          {
            key: "open",
            icon: canEdit ? <LuPencil /> : <LuEye />,
            label: canEdit ? "Edit permissions" : "View permissions",
            onClick: () => navigate(paths.role(orgSlug, role.id)),
          },
          ...(canChange && limits?.customRoles
            ? [{ key: "clone", icon: <LuCopy />, label: "Clone", onClick: () => onClone(role) }]
            : []),
          ...(canChange && !role.isSystem
            ? [
                { type: "divider" as const },
                {
                  key: "delete",
                  icon: <LuTrash2 />,
                  danger: true,
                  disabled: blocker !== null,
                  label: (
                    <Tooltip placement="left" title={blocker}>
                      <span>Delete</span>
                    </Tooltip>
                  ),
                  onClick: () => onDelete(role),
                },
              ]
            : []),
        ],
      }}
    >
      <Button
        type="text"
        size="small"
        aria-label={`Actions for ${role.name}`}
        icon={<LuEllipsis />}
        className={className}
      />
    </Dropdown>
  );
}
