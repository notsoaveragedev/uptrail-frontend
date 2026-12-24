import { AccessRuler } from "@/components/access/AccessRuler";
import { PersonCell } from "@/components/ui/PersonCell";
import { useMemberChecks } from "@/hooks/useMemberChecks";
import { findRole } from "@/lib/members";
import { expandPermissions } from "@/lib/permissions";
import { CURRENT_MEMBER_ID } from "@/mocks/team";
import type { Member } from "@/types/member";
import type { Role } from "@/types/rbac";
import { LastActive } from "./LastActive";
import { MemberMenu } from "./MemberMenu";
import { MemberRoleCell } from "./MemberRoleCell";
import { OverridesNote } from "./OverridesNote";
import { useMemberActions } from "./useMemberActions";

type MembersListProps = {
  members: Member[];
  allMembers: Member[];
  roles: Role[];
  onManageOverrides: (member: Member) => void;
};

export function MembersList({ members, allMembers, roles, onManageOverrides }: MembersListProps) {
  const { editCheck, removeCheck } = useMemberChecks(allMembers, roles);
  const actions = useMemberActions();

  return (
    <ul className="divide-y divide-line">
      {members.map((member) => (
        <li key={member.id} className="flex flex-col gap-2 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <PersonCell name={member.name} email={member.email} isYou={member.id === CURRENT_MEMBER_ID} />
            <MemberMenu
              member={member}
              editCheck={editCheck(member)}
              removeCheck={removeCheck(member)}
              onManageOverrides={onManageOverrides}
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <MemberRoleCell
              member={member}
              roles={roles}
              check={editCheck(member)}
              onChange={(role) => actions.changeRole([member], role)}
            />
            <LastActive timestamp={member.lastActiveAt} />
          </div>
          <OverridesNote
            member={member}
            roles={roles}
            canEdit={editCheck(member).allowed}
            onManage={onManageOverrides}
          />
          <AccessRuler permissions={expandPermissions(findRole(roles, member.roleId)?.permissions ?? [])} />
        </li>
      ))}
    </ul>
  );
}
