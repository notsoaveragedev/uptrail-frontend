import { useQuery } from "@tanstack/react-query";
import { Breadcrumb } from "antd";
import { useState } from "react";
import { LuCopy, LuShieldOff } from "react-icons/lu";
import { Link, useParams } from "react-router";
import { membersQuery } from "@/api/members";
import { rolesQuery } from "@/api/roles";
import { TimeAgo } from "@/components/monitors/TimeAgo";
import { CreateRoleButton } from "@/components/roles/CreateRoleButton";
import { NewRoleModal } from "@/components/roles/NewRoleModal";
import { RoleEditor } from "@/components/roles/RoleEditor";
import { RowsSkeleton } from "@/components/settings/RowsSkeleton";
import { SettingsFrame } from "@/components/settings/SettingsFrame";
import { EmptyState } from "@/components/ui/EmptyState";
import { LinkButton } from "@/components/ui/LinkButton";
import { MetaList } from "@/components/ui/MetaList";
import { PageHeader } from "@/components/ui/PageHeader";
import { useCurrentRole, usePermission } from "@/hooks/usePermission";
import { canGrantRole } from "@/lib/permissions";
import { holdersText } from "@/lib/members";
import { paths } from "@/lib/paths";
import type { Role } from "@/types/rbac";

export function RoleEditorPage() {
  const { orgSlug = "", roleId = "" } = useParams();
  const { data: roles } = useQuery(rolesQuery(orgSlug));
  const { data: members } = useQuery(membersQuery(orgSlug));
  const canManage = usePermission("role:manage");
  const { granted } = useCurrentRole();
  const [cloneSource, setCloneSource] = useState<Role | undefined>(undefined);
  const role = roles?.find((item) => item.id === roleId);

  if (roles && !role) return <DeletedRole />;

  return (
    <>
      <title>{`${role?.name ?? "Role"} · Roles · Uptrail`}</title>
      <Breadcrumb
        className="-mb-2 text-xs"
        items={[{ title: <Link to={paths.settings(orgSlug, "roles")}>Roles</Link> }, { title: role?.name ?? "…" }]}
      />
      <PageHeader
        level={2}
        title={role?.name ?? "Loading role"}
        meta={
          role &&
          members && (
            <MetaList>
              <span>{role.isSystem ? "Built-in role" : "Custom role"}</span>
              <span>{holdersText(members, role.id)}</span>
              {!role.isSystem && (
                <span>
                  edited <TimeAgo timestamp={role.updatedAt} intervalMs={60_000} />
                </span>
              )}
            </MetaList>
          )
        }
        actions={
          role &&
          canManage.allowed &&
          canGrantRole(granted, role).allowed && (
            <CreateRoleButton icon={<LuCopy />} onClick={() => setCloneSource(role)}>
              Clone
            </CreateRoleButton>
          )
        }
      />
      {role && roles && members ? (
        <RoleEditor key={role.id} role={role} roles={roles} members={members} />
      ) : (
        <SettingsFrame title="Role">
          <RowsSkeleton rows={12} rowClassName="h-11" />
        </SettingsFrame>
      )}
      {roles && <NewRoleModal source={cloneSource} roles={roles} onClose={() => setCloneSource(undefined)} />}
    </>
  );
}

function DeletedRole() {
  const { orgSlug = "" } = useParams();
  return (
    <SettingsFrame title="Role not found">
      <title>Role not found · Uptrail</title>
      <EmptyState
        icon={<LuShieldOff />}
        title="This role no longer exists"
        description="It may have been deleted. The other roles are still here."
        action={<LinkButton to={paths.settings(orgSlug, "roles")}>Back to roles</LinkButton>}
      />
    </SettingsFrame>
  );
}
