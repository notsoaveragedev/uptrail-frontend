import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import { rolesQuery } from "@/api/roles";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { NewRoleModal } from "@/components/roles/NewRoleModal";
import { RolesExplorer } from "@/components/roles/RolesExplorer";
import { SettingsFrame } from "@/components/settings/SettingsFrame";
import type { Role } from "@/types/rbac";

export function RolesPage() {
  const { orgSlug = "" } = useParams();
  const { data: roles } = useQuery(rolesQuery(orgSlug));
  const [cloneSource, setCloneSource] = useState<Role | null | undefined>(undefined);

  return (
    <>
      <title>Roles · Settings · Uptrail</title>
      <SettingsFrame title="Roles">
        <SectionErrorBoundary>
          <RolesExplorer onClone={setCloneSource} onCreate={() => setCloneSource(null)} />
        </SectionErrorBoundary>
      </SettingsFrame>
      {roles && <NewRoleModal source={cloneSource} roles={roles} onClose={() => setCloneSource(undefined)} />}
    </>
  );
}
