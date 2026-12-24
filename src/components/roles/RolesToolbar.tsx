import { LuPlus } from "react-icons/lu";
import { Can } from "@/components/rbac/Can";
import type { Role } from "@/types/rbac";
import { CreateRoleButton } from "./CreateRoleButton";

type RolesToolbarProps = { roles: Role[]; readout: string | null; onCreate: () => void };

export function RolesToolbar({ roles, readout, onCreate }: RolesToolbarProps) {
  const custom = roles.filter((role) => !role.isSystem).length;

  return (
    <div className="flex min-h-14 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line p-3 pl-4">
      {roles.length > 0 && (
        <p className="shrink-0 text-ink">
          {roles.length - custom} built-in, {custom} custom
        </p>
      )}
      <p className="min-w-0 flex-1 truncate text-muted max-sm:order-last max-sm:basis-full max-sm:whitespace-normal">
        {readout ?? "Tall marks can change things, short marks can only read."}
      </p>
      <Can permission="role:manage">
        <CreateRoleButton type="primary" icon={<LuPlus />} onClick={onCreate}>
          Create role
        </CreateRoleButton>
      </Can>
    </div>
  );
}
