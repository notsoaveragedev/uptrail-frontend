import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useParams } from "react-router";
import { membersQuery } from "@/api/members";
import { rolesQuery } from "@/api/roles";
import { findOrganization } from "@/lib/currentOrg";
import { findRole } from "@/lib/members";
import { checkPermission, expandPermissions } from "@/lib/permissions";
import { CURRENT_MEMBER_ID, SYSTEM_ROLES } from "@/mocks/team";

const LEAST_ACCESS_ROLE = SYSTEM_ROLES.find((role) => role.key === "viewer")!;

export function useCurrentRole() {
  const { orgSlug = "" } = useParams();
  const { data: roles = SYSTEM_ROLES } = useQuery(rolesQuery(orgSlug));
  const { data: members } = useQuery(membersQuery(orgSlug));
  const ownRoleId = members?.find((member) => member.id === CURRENT_MEMBER_ID)?.roleId;
  const role = findRole(roles, ownRoleId ?? findOrganization(orgSlug).roleId) ?? LEAST_ACCESS_ROLE;
  return useMemo(() => ({ role, granted: expandPermissions(role.permissions) }), [role]);
}

export function usePermission(permission: string) {
  const { role, granted } = useCurrentRole();
  return checkPermission(granted, permission, role.name);
}
