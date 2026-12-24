import { useCurrentRole, usePermission } from "@/hooks/usePermission";
import { isLastOwner, LAST_OWNER_REASON, memberEditCheck } from "@/lib/members";
import { CURRENT_MEMBER_ID } from "@/mocks/team";
import type { Member } from "@/types/member";
import type { PermissionCheck, Role } from "@/types/rbac";

export function useMemberChecks(allMembers: Member[], roles: Role[]) {
  const { granted } = useCurrentRole();
  const canUpdate = usePermission("member:update");
  const canRemove = usePermission("member:remove");

  function withPermission(permission: PermissionCheck, member: Member) {
    return permission.allowed ? memberEditCheck(member, allMembers, roles, granted) : permission;
  }

  function removeCheck(member: Member): PermissionCheck {
    if (member.id !== CURRENT_MEMBER_ID) return withPermission(canRemove, member);
    return isLastOwner(member, allMembers)
      ? { allowed: false, reason: LAST_OWNER_REASON }
      : { allowed: true, reason: null };
  }

  return {
    canSelect: canUpdate.allowed || canRemove.allowed,
    editCheck: (member: Member) => withPermission(canUpdate, member),
    removeCheck,
  };
}
