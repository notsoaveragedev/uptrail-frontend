import { useQuery } from "@tanstack/react-query";
import { Button } from "antd";
import { useState } from "react";
import { LuMailPlus, LuUsers } from "react-icons/lu";
import { useParams } from "react-router";
import { invitationsQuery, membersQuery } from "@/api/members";
import { rolesQuery } from "@/api/roles";
import { Can } from "@/components/rbac/Can";
import { RowsSkeleton } from "@/components/settings/RowsSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useMemberFilters } from "@/hooks/useMemberFilters";
import { useNow } from "@/hooks/useNow";
import { usePlan } from "@/hooks/usePlan";
import { filterInvitations, filterMembers, seatsUsed } from "@/lib/members";
import type { Invitation, Member } from "@/types/member";
import type { Role } from "@/types/rbac";
import { InvitationsList } from "./InvitationsList";
import { InvitationsTable } from "./InvitationsTable";
import { MemberBulkBar } from "./MemberBulkBar";
import { MembersList } from "./MembersList";
import { MembersTable } from "./MembersTable";
import { MembersToolbar } from "./MembersToolbar";
import { OverridesModal } from "./OverridesModal";

export function MembersExplorer({ onInvite }: { onInvite: () => void }) {
  const { orgSlug = "" } = useParams();
  const { data: members } = useQuery(membersQuery(orgSlug));
  const { data: invitations } = useQuery(invitationsQuery(orgSlug));
  const { data: roles } = useQuery(rolesQuery(orgSlug));
  const { tab } = useMemberFilters();
  const content = { members: members ?? [], invitations: invitations ?? [], roles: roles ?? [], onInvite };

  return (
    <>
      <MembersToolbar {...content} />
      <SeatsLine members={content.members} invitations={content.invitations} />
      {!members || !invitations || !roles ? (
        <RowsSkeleton />
      ) : tab === "members" ? (
        <MembersView members={members} roles={roles} />
      ) : (
        <InvitationsView {...content} />
      )}
    </>
  );
}

function SeatsLine({ members, invitations }: { members: Member[]; invitations: Invitation[] }) {
  const now = useNow(60_000);
  const { limits } = usePlan();
  if (!limits?.members || members.length === 0) return null;
  const used = seatsUsed(members, invitations, now);

  return (
    <p className="border-b border-line bg-panel px-4 py-2 text-xs text-muted">
      <span className={used >= limits.members ? "text-down" : "text-ink"}>
        {used} of {limits.members} seats used
      </span>
      , including invites
    </p>
  );
}

function MembersView({ members, roles }: { members: Member[]; roles: Role[] }) {
  const isPhone = useMediaQuery("(max-width: 767px)");
  const { filters, clear } = useMemberFilters();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [overridesFor, setOverridesFor] = useState<Member | null>(null);
  const visible = filterMembers(members, filters);
  const selected = visible.filter((member) => selectedIds.includes(member.id));

  if (visible.length === 0) {
    return <EmptyState icon={<LuUsers />} title="No one matches these filters" onClear={clear} />;
  }

  const shared = { members: visible, allMembers: members, roles, onManageOverrides: setOverridesFor };
  return (
    <>
      {isPhone ? (
        <MembersList {...shared} />
      ) : (
        <>
          <MembersTable {...shared} selectedIds={selected.map((member) => member.id)} onSelect={setSelectedIds} />
          <MemberBulkBar selected={selected} roles={roles} onClear={() => setSelectedIds([])} />
        </>
      )}
      <OverridesModal member={overridesFor} roles={roles} onClose={() => setOverridesFor(null)} />
    </>
  );
}

type InvitationsViewProps = { invitations: Invitation[]; roles: Role[]; onInvite: () => void };

function InvitationsView({ invitations, roles, onInvite }: InvitationsViewProps) {
  const isPhone = useMediaQuery("(max-width: 767px)");
  const { filters, hasFilters, clear } = useMemberFilters();
  const visible = filterInvitations(invitations, filters);

  if (visible.length === 0 && hasFilters) {
    return <EmptyState icon={<LuMailPlus />} title="No invitations match these filters" onClear={clear} />;
  }
  if (visible.length === 0) {
    return (
      <EmptyState
        icon={<LuMailPlus />}
        title="No open invitations"
        description="Invite teammates or clients. Links expire after 7 days."
        action={
          <Can permission="member:invite">
            <Button onClick={onInvite}>Invite members</Button>
          </Can>
        }
      />
    );
  }
  return isPhone ? (
    <InvitationsList invitations={visible} roles={roles} />
  ) : (
    <InvitationsTable invitations={visible} roles={roles} />
  );
}
