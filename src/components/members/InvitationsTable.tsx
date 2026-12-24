import { Table, type TableColumnsType } from "antd";
import { AccessRuler } from "@/components/access/AccessRuler";
import { RoleName } from "@/components/settings/RoleName";
import { PersonCell } from "@/components/ui/PersonCell";
import { useHoveredPermission } from "@/hooks/useHoveredPermission";
import { useNow } from "@/hooks/useNow";
import { usePermission } from "@/hooks/usePermission";
import { findRole } from "@/lib/members";
import { expandPermissions, permissionTitle } from "@/lib/permissions";
import type { Invitation } from "@/types/member";
import type { Role } from "@/types/rbac";
import { InvitationActions } from "./InvitationActions";
import { InvitationExpiry } from "./InvitationExpiry";

type InvitationsTableProps = { invitations: Invitation[]; roles: Role[] };

export function InvitationsTable({ invitations, roles }: InvitationsTableProps) {
  const now = useNow(60_000);
  const canInvite = usePermission("member:invite");
  const { hovered, hoverProps } = useHoveredPermission();

  const columns: TableColumnsType<Invitation> = [
    {
      title: "Email",
      key: "email",
      ellipsis: true,
      render: (_, invitation) => <span className="font-medium text-ink">{invitation.email}</span>,
    },
    {
      title: "Role",
      key: "role",
      width: 152,
      render: (_, invitation) => <RoleName role={findRole(roles, invitation.roleId)} />,
    },
    {
      title: hovered ? <span className="text-ink">{permissionTitle(hovered)}</span> : "Access they'll get",
      key: "access",
      width: 288,
      render: (_, invitation, index) => (
        <AccessRuler
          permissions={expandPermissions(findRole(roles, invitation.roleId)?.permissions ?? [])}
          activeKey={hovered}
          delayMs={index * 20}
        />
      ),
    },
    {
      title: "Invited by",
      key: "invitedBy",
      width: 160,
      render: (_, invitation) => <PersonCell name={invitation.invitedBy} isMuted />,
    },
    {
      title: "Expires",
      key: "expires",
      width: 128,
      render: (_, invitation) => <InvitationExpiry invitation={invitation} now={now} />,
    },
    {
      title: <span className="sr-only">Actions</span>,
      key: "actions",
      width: 128,
      render: (_, invitation) =>
        canInvite.allowed && <InvitationActions invitation={invitation} now={now} className="row-actions" />,
    },
  ];

  return (
    <div {...hoverProps}>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={invitations}
        tableLayout="fixed"
        scroll={{ x: 1060 }}
        rowClassName="group"
        pagination={false}
      />
    </div>
  );
}
