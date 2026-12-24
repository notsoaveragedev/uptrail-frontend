import { Link, useParams } from "react-router";
import { AccessRuler } from "@/components/access/AccessRuler";
import { TimeAgo } from "@/components/monitors/TimeAgo";
import { holdersText } from "@/lib/members";
import { paths } from "@/lib/paths";
import { expandPermissions } from "@/lib/permissions";
import { ROLE_GRID } from "@/lib/roles";
import type { Member } from "@/types/member";
import type { Role } from "@/types/rbac";
import { RoleMenu } from "./RoleMenu";

type RoleRowProps = {
  role: Role;
  members: Member[];
  activeKey: string | null;
  delayMs: number;
  onClone: (role: Role) => void;
  onDelete: (role: Role) => void;
};

export function RoleRow({ role, members, activeKey, delayMs, onClone, onDelete }: RoleRowProps) {
  const { orgSlug = "" } = useParams();
  const holders = holdersText(members, role.id);

  return (
    <li
      className={`group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2.5 px-4 py-3 hover:bg-hover/50 md:h-16 md:py-0 ${ROLE_GRID}`}
    >
      <span className="flex min-w-0 flex-col">
        <Link
          to={paths.role(orgSlug, role.id)}
          className="self-start font-medium text-ink outline-none after:absolute after:inset-0 focus-visible:after:shadow-[inset_0_0_0_2px_var(--accent)]"
        >
          {role.name}
        </Link>
        <span title={role.description} className="truncate text-xs text-muted">
          {role.description}
        </span>
      </span>
      <span className="relative z-1 max-md:order-1 max-md:col-span-2">
        <AccessRuler
          permissions={expandPermissions(role.permissions)}
          activeKey={activeKey}
          delayMs={delayMs}
          className="pointer-events-none h-7 md:pointer-events-auto"
        />
      </span>
      <span className="relative z-1 text-xs max-md:order-2 max-md:col-span-2">
        {holders === "Nobody" ? (
          <span className="text-muted">Nobody yet</span>
        ) : (
          <Link
            to={paths.settings(orgSlug, "members", { role: role.id })}
            className="text-muted hover:text-ink hover:underline"
          >
            {holders}
          </Link>
        )}
      </span>
      <span className="text-xs text-muted max-xl:hidden">
        {role.isSystem ? "Built-in" : <TimeAgo timestamp={role.updatedAt} intervalMs={60_000} />}
      </span>
      <span className="relative z-1 justify-self-end max-md:order-first max-md:col-start-2 max-md:row-start-1">
        <RoleMenu
          role={role}
          members={members}
          onClone={onClone}
          onDelete={onDelete}
          className="row-actions max-md:opacity-100"
        />
      </span>
    </li>
  );
}
