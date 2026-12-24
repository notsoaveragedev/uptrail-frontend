import { useProjectOptions } from "@/hooks/useProject";
import { roleName } from "@/lib/members";
import type { Member } from "@/types/member";
import type { Role } from "@/types/rbac";

type OverridesNoteProps = { member: Member; roles: Role[]; canEdit: boolean; onManage: (member: Member) => void };

export function OverridesNote({ member, roles, canEdit, onManage }: OverridesNoteProps) {
  const projects = useProjectOptions();
  const [first, ...rest] = member.projectOverrides;
  if (!first) return null;

  const project = projects.find((item) => item.value === first.project)?.label ?? first.project;
  const text = rest.length > 0 ? `${rest.length + 1} project roles` : `${roleName(roles, first.roleId)} in ${project}`;
  if (!canEdit) return <span className="truncate text-xs text-muted">{text}</span>;

  return (
    <button
      type="button"
      onClick={() => onManage(member)}
      className="max-w-full cursor-pointer self-start truncate text-left text-xs text-muted underline decoration-line-strong underline-offset-3 hover:text-ink"
    >
      {text}
    </button>
  );
}
