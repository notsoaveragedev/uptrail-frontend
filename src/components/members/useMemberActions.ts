import { useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router";
import {
  invitationsQuery,
  membersQuery,
  useRemoveMembers,
  useRevokeInvitations,
  useSaveInvitation,
  useSaveMember,
} from "@/api/members";
import { useConfirm } from "@/hooks/useConfirm";
import { usePlan } from "@/hooks/usePlan";
import { useToast } from "@/hooks/useToast";
import { plural } from "@/lib/format";
import { INVITE_TTL_MS, isInvitationExpired, leavesNoOwner, OWNER_ROLE_ID, seatsUsed } from "@/lib/members";
import { shortName } from "@/lib/people";
import { CURRENT_MEMBER_ID } from "@/mocks/team";
import type { Invitation, Member } from "@/types/member";
import type { Role } from "@/types/rbac";

export function useMemberActions() {
  const { orgSlug = "" } = useParams();
  const queryClient = useQueryClient();
  const toast = useToast();
  const confirm = useConfirm();
  const { limits } = usePlan();
  const saveMember = useSaveMember(orgSlug);
  const removeMembers = useRemoveMembers(orgSlug);
  const saveInvitation = useSaveInvitation(orgSlug);
  const revokeInvitations = useRevokeInvitations(orgSlug);

  function latestMembers() {
    return queryClient.getQueryData(membersQuery(orgSlug).queryKey) ?? [];
  }

  function blockLastOwner(members: Member[], nextRoleId: string | null) {
    const ids = members.map((member) => member.id);
    if (!leavesNoOwner(latestMembers(), ids, nextRoleId)) return false;
    toast.error("An organization needs at least one Owner", "Transfer ownership before changing the last Owner.");
    return true;
  }

  function confirmRoleChange(changed: Member[], role: Role) {
    if (changed.some((member) => member.id === CURRENT_MEMBER_ID)) {
      return confirm({
        title: `Change your own role to ${role.name}?`,
        description: "You may lose access to settings you can see now, including this page.",
        confirmLabel: "Change my role",
        isDanger: true,
      });
    }
    if (role.id === OWNER_ROLE_ID) {
      return confirm({
        title: `Make ${changed.length === 1 ? changed[0].name : plural(changed.length, "member")} an Owner?`,
        description: "Owners can delete the organization and change every other member's role, including yours.",
        confirmLabel: "Make Owner",
        isDanger: true,
      });
    }
    return true;
  }

  function restoreRoles(members: Member[]) {
    const latest = latestMembers();
    for (const { id, roleId } of members) {
      const member = latest.find((item) => item.id === id);
      if (member) saveMember.mutate({ ...member, roleId });
    }
  }

  async function changeRole(members: Member[], role: Role) {
    const changed = members.filter((member) => member.roleId !== role.id);
    if (changed.length === 0 || blockLastOwner(changed, role.id)) return false;
    if (!(await confirmRoleChange(changed, role))) return false;
    changed.forEach((member) => saveMember.mutate({ ...member, roleId: role.id }));
    const title =
      changed.length === 1
        ? `${shortName(changed[0].name)} is now ${role.name}`
        : `${plural(changed.length, "member")} are now ${role.name}`;
    toast.success(title, undefined, { label: "Undo", onClick: () => restoreRoles(changed) });
    return true;
  }

  async function remove(members: Member[]) {
    if (blockLastOwner(members, null)) return false;
    const subject = members.length === 1 ? members[0].name : plural(members.length, "member");
    const isConfirmed = await confirm({
      title: `Remove ${subject}?`,
      description: "They lose access right away. Their monitors, dashboards and incident history stay.",
      confirmLabel: "Remove",
      isDanger: true,
    });
    if (!isConfirmed) return false;
    removeMembers.mutate(members.map((member) => member.id));
    toast.success(`${subject} removed`, undefined, {
      label: "Undo",
      onClick: () => members.forEach((member) => saveMember.mutate(member)),
    });
    return true;
  }

  async function revoke(invitation: Invitation) {
    const isConfirmed = await confirm({
      title: `Revoke the invite for ${invitation.email}?`,
      description: "The invite link stops working. You can invite them again later.",
      confirmLabel: "Revoke",
      isDanger: true,
    });
    if (!isConfirmed) return;
    revokeInvitations.mutate([invitation.id]);
    toast.success("Invite revoked", invitation.email, {
      label: "Undo",
      onClick: () => saveInvitation.mutate(invitation),
    });
  }

  function resend(invitation: Invitation) {
    const now = Date.now();
    const invitations = queryClient.getQueryData(invitationsQuery(orgSlug).queryKey) ?? [];
    const memberLimit = limits?.members ?? Infinity;
    if (isInvitationExpired(invitation, now) && seatsUsed(latestMembers(), invitations, now) >= memberLimit) {
      toast.error("No seats left", `Your plan includes ${memberLimit} members. Upgrade to Pro or remove someone.`);
      return;
    }
    saveInvitation.mutate({ ...invitation, createdAt: now, expiresAt: now + INVITE_TTL_MS });
    toast.success("Invite resent", `${invitation.email} has a new link that expires in 7 days.`);
  }

  return { changeRole, remove, revoke, resend, saveMember };
}
