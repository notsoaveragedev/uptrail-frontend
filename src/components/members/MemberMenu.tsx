import { Button, Dropdown, Tooltip } from "antd";
import { LuCopy, LuEllipsis, LuFolderLock, LuLogOut, LuUserMinus } from "react-icons/lu";
import { useParams } from "react-router";
import { useCopy } from "@/hooks/useCopy";
import { useLeaveOrganization } from "@/hooks/useLeaveOrganization";
import { findOrganization } from "@/lib/currentOrg";
import { CURRENT_MEMBER_ID } from "@/mocks/team";
import type { Member } from "@/types/member";
import type { PermissionCheck } from "@/types/rbac";
import { useMemberActions } from "./useMemberActions";

type MemberMenuProps = {
  member: Member;
  editCheck: PermissionCheck;
  removeCheck: PermissionCheck;
  onManageOverrides: (member: Member) => void;
  className?: string;
};

export function MemberMenu({ member, editCheck, removeCheck, onManageOverrides, className }: MemberMenuProps) {
  const { orgSlug = "" } = useParams();
  const copy = useCopy();
  const actions = useMemberActions();
  const leave = useLeaveOrganization();
  const isYou = member.id === CURRENT_MEMBER_ID;

  return (
    <Dropdown
      trigger={["click"]}
      placement="bottomRight"
      menu={{
        items: [
          {
            key: "overrides",
            icon: <LuFolderLock />,
            label: <ReasonLabel label="Project access" check={editCheck} />,
            disabled: !editCheck.allowed,
            onClick: () => onManageOverrides(member),
          },
          {
            key: "copy",
            icon: <LuCopy />,
            label: "Copy email",
            onClick: () => copy(member.email, "Email copied", member.email),
          },
          { type: "divider" },
          {
            key: "remove",
            icon: isYou ? <LuLogOut /> : <LuUserMinus />,
            danger: true,
            disabled: !removeCheck.allowed,
            label: (
              <ReasonLabel label={isYou ? "Leave organization" : "Remove from organization"} check={removeCheck} />
            ),
            onClick: () => (isYou ? leave(findOrganization(orgSlug)) : actions.remove([member])),
          },
        ],
      }}
    >
      <Button
        type="text"
        size="small"
        aria-label={`Actions for ${member.name}`}
        icon={<LuEllipsis />}
        className={className}
      />
    </Dropdown>
  );
}

function ReasonLabel({ label, check }: { label: string; check: PermissionCheck }) {
  return (
    <Tooltip title={check.reason} placement="left">
      <span>{label}</span>
    </Tooltip>
  );
}
