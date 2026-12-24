import type { Role } from "@/types/rbac";

export function RoleName({ role }: { role: Role | undefined }) {
  return role ? <span className="text-ink">{role.name}</span> : <span className="text-subtle">Deleted role</span>;
}
