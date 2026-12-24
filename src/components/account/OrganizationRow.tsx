import { useQuery } from "@tanstack/react-query";
import { Button, Dropdown, Tooltip } from "antd";
import { LuEllipsis, LuLogOut, LuSettings } from "react-icons/lu";
import { Link, useNavigate } from "react-router";
import { rolesQuery } from "@/api/roles";
import { AccessRuler } from "@/components/access/AccessRuler";
import { RoleName } from "@/components/settings/RoleName";
import { canLeaveOrganization, ORGANIZATION_GRID } from "@/lib/account";
import { formatMonth, plural } from "@/lib/format";
import { findRole } from "@/lib/members";
import { paths } from "@/lib/paths";
import { checkPermission, expandPermissions } from "@/lib/permissions";
import type { AccountOrganization } from "@/types/account";

type OrganizationRowProps = {
  org: AccountOrganization;
  isCurrent: boolean;
  delayMs: number;
  onLeave: (org: AccountOrganization) => void;
};

export function OrganizationRow({ org, isCurrent, delayMs, onLeave }: OrganizationRowProps) {
  const navigate = useNavigate();
  const { data: roles } = useQuery(rolesQuery(org.slug));
  const role = roles && findRole(roles, org.roleId);
  const leaveCheck = canLeaveOrganization(org);
  const canOpenSettings =
    role && checkPermission(expandPermissions(role.permissions), "org:settings", role.name).allowed;

  return (
    <li
      className={`relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2.5 px-4 py-3.5 hover:bg-hover/50 md:px-5 ${ORGANIZATION_GRID}`}
    >
      <span className="flex min-w-0 flex-col">
        <span className="flex min-w-0 items-baseline gap-2">
          <Link
            to={paths.overview(org.slug)}
            className="truncate font-medium text-ink outline-none after:absolute after:inset-0 focus-visible:after:shadow-[inset_0_0_0_2px_var(--accent)]"
          >
            {org.name}
          </Link>
          {isCurrent && <span className="shrink-0 text-xs text-muted">Last opened</span>}
        </span>
        <span className="truncate text-xs text-muted">
          {plural(org.memberCount, "member")}, joined {formatMonth(org.joinedAt)}
        </span>
      </span>
      <span className="max-md:order-2 max-md:col-span-2">{roles && <RoleName role={role} />}</span>
      <span className="h-6 max-md:order-3 max-md:col-span-2">
        {role && <AccessRuler permissions={expandPermissions(role.permissions)} delayMs={delayMs} className="h-6" />}
      </span>
      <span className="relative z-1 flex items-center gap-1 justify-self-end max-md:order-1">
        <Dropdown
          trigger={["click"]}
          placement="bottomRight"
          menu={{
            items: [
              ...(canOpenSettings
                ? [
                    {
                      key: "settings",
                      icon: <LuSettings />,
                      label: "Organization settings",
                      onClick: () => navigate(paths.settings(org.slug)),
                    },
                    { type: "divider" as const },
                  ]
                : []),
              {
                key: "leave",
                icon: <LuLogOut />,
                danger: true,
                disabled: !leaveCheck.allowed,
                label: (
                  <Tooltip title={leaveCheck.reason} placement="left">
                    <span>Leave organization</span>
                  </Tooltip>
                ),
                onClick: () => onLeave(org),
              },
            ],
          }}
        >
          <Button type="text" aria-label={`Actions for ${org.name}`} icon={<LuEllipsis />} />
        </Dropdown>
      </span>
    </li>
  );
}
