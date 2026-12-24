import { Button } from "antd";
import { LuUserPlus } from "react-icons/lu";
import { FacetFilter } from "@/components/monitors-list/FacetFilter";
import { Can } from "@/components/rbac/Can";
import { ListTabs } from "@/components/ui/ListTabs";
import { ToolbarDivider } from "@/components/ui/ToolbarDivider";
import { useMemberFilters } from "@/hooks/useMemberFilters";
import { countBy } from "@/lib/list";
import { memberRoleIds } from "@/lib/members";
import type { Invitation, Member } from "@/types/member";
import type { Role } from "@/types/rbac";
import { ResetFiltersButton } from "@/components/ui/ResetFiltersButton";
import { ToolbarSearch } from "@/components/ui/ToolbarSearch";

type MembersToolbarProps = {
  members: Member[];
  invitations: Invitation[];
  roles: Role[];
  onInvite: () => void;
};

export function MembersToolbar({ members, invitations, roles, onInvite }: MembersToolbarProps) {
  const { tab, filters, hasFilters, setTab, setParam, clear } = useMemberFilters();
  const roleCounts =
    tab === "members" ? countBy(members, memberRoleIds) : countBy(invitations, (invitation) => invitation.roleId);

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
      <ListTabs
        label="Members or invitations"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "members", label: "Members", count: members.length },
          { value: "invitations", label: "Invitations", count: invitations.length },
        ]}
      />
      <span className="max-sm:hidden">
        <ToolbarDivider />
      </span>
      <FacetFilter
        label="Role"
        selected={filters.roles}
        onChange={(values) => setParam("role", values)}
        options={roles.map((role) => ({ value: role.id, label: role.name, count: roleCounts[role.id] }))}
      />
      <ResetFiltersButton isVisible={hasFilters} onClick={clear} />
      <ToolbarSearch
        label="Search members"
        placeholder="Search by name or email"
        value={filters.query}
        onChange={(value) => setParam("q", value)}
        className="ml-auto max-sm:w-full"
      />
      <Can permission="member:invite">
        <Button type="primary" icon={<LuUserPlus />} onClick={onInvite} className="max-sm:w-full">
          Invite members
        </Button>
      </Can>
    </div>
  );
}
