import { Table, type TableColumnsType } from "antd";
import { AccessRuler } from "@/components/access/AccessRuler";
import { PersonCell } from "@/components/ui/PersonCell";
import { useHoveredPermission } from "@/hooks/useHoveredPermission";
import { useMemberChecks } from "@/hooks/useMemberChecks";
import { formatMonth } from "@/lib/format";
import { findRole } from "@/lib/members";
import { expandPermissions, permissionTitle } from "@/lib/permissions";
import { CURRENT_MEMBER_ID } from "@/mocks/team";
import type { Member } from "@/types/member";
import type { Role } from "@/types/rbac";
import { LastActive } from "./LastActive";
import { MemberMenu } from "./MemberMenu";
import { MemberRoleCell } from "./MemberRoleCell";
import { OverridesNote } from "./OverridesNote";
import { useMemberActions } from "./useMemberActions";

type MembersTableProps = {
  members: Member[];
  allMembers: Member[];
  roles: Role[];
  selectedIds: string[];
  onSelect: (ids: string[]) => void;
  onManageOverrides: (member: Member) => void;
};

const STAGGERED_ROWS = 10;

export function MembersTable({
  members,
  allMembers,
  roles,
  selectedIds,
  onSelect,
  onManageOverrides,
}: MembersTableProps) {
  const { canSelect, editCheck, removeCheck } = useMemberChecks(allMembers, roles);
  const { hovered, hoverProps } = useHoveredPermission();
  const actions = useMemberActions();

  const columns: TableColumnsType<Member> = [
    {
      title: "Member",
      key: "member",
      render: (_, member) => (
        <PersonCell name={member.name} email={member.email} isYou={member.id === CURRENT_MEMBER_ID} />
      ),
    },
    {
      title: "Role",
      key: "role",
      width: 184,
      render: (_, member) => (
        <span className="flex min-w-0 flex-col">
          <MemberRoleCell
            member={member}
            roles={roles}
            check={editCheck(member)}
            onChange={(role) => actions.changeRole([member], role)}
          />
          <OverridesNote
            member={member}
            roles={roles}
            canEdit={editCheck(member).allowed}
            onManage={onManageOverrides}
          />
        </span>
      ),
    },
    {
      title: hovered ? <span className="text-ink">{permissionTitle(hovered)}</span> : "Access from role",
      key: "access",
      width: 288,
      render: (_, member, index) => (
        <AccessRuler
          permissions={expandPermissions(findRole(roles, member.roleId)?.permissions ?? [])}
          activeKey={hovered}
          delayMs={Math.min(index, STAGGERED_ROWS) * 20}
        />
      ),
    },
    {
      title: "Last active",
      key: "active",
      width: 112,
      render: (_, member) => <LastActive timestamp={member.lastActiveAt} />,
    },
    {
      title: "Joined",
      key: "joined",
      width: 104,
      responsive: ["xl"],
      render: (_, member) => <span className="font-mono text-xs text-muted">{formatMonth(member.joinedAt)}</span>,
    },
    {
      title: <span className="sr-only">Actions</span>,
      key: "actions",
      width: 56,
      render: (_, member) => (
        <MemberMenu
          member={member}
          editCheck={editCheck(member)}
          removeCheck={removeCheck(member)}
          onManageOverrides={onManageOverrides}
          className="row-actions"
        />
      ),
    },
  ];

  return (
    <div {...hoverProps}>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={members}
        tableLayout="fixed"
        scroll={{ x: 900 }}
        rowClassName="group"
        rowSelection={
          canSelect
            ? {
                selectedRowKeys: selectedIds,
                onChange: (keys) => onSelect(keys as string[]),
                columnWidth: 44,
                getCheckboxProps: (member) => ({
                  "aria-label": `Select ${member.name}`,
                  disabled:
                    member.id === CURRENT_MEMBER_ID || !(editCheck(member).allowed || removeCheck(member).allowed),
                }),
              }
            : undefined
        }
        pagination={{ pageSize: 20, showSizeChanger: false, hideOnSinglePage: true }}
        className="[&_.ant-table-pagination]:px-4"
      />
    </div>
  );
}
