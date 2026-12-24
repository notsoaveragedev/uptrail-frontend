import { queryOptions } from "@tanstack/react-query";
import { findOrganization } from "@/lib/currentOrg";
import { fakeRequest } from "@/lib/fakeRequest";
import { OWNER_ROLE_ID } from "@/lib/members";
import { queryClient } from "@/lib/queryClient";
import { invitationStore, memberStore } from "@/mocks/orgStores";
import { accountOrgStore } from "@/mocks/settingsStore";
import { CURRENT_MEMBER_ID } from "@/mocks/team";
import type { Invitation, Member } from "@/types/member";
import { accountOrganizationsQuery } from "./account";
import { useRemoveMutation, useUpsertMutation } from "./optimistic";

function membersKey(orgSlug: string) {
  return ["members", orgSlug] as const;
}

function invitationsKey(orgSlug: string) {
  return ["invitations", orgSlug] as const;
}

export function membersQuery(orgSlug: string) {
  return queryOptions({
    queryKey: membersKey(orgSlug),
    queryFn: async () => {
      await fakeRequest(300);
      return memberStore(orgSlug).list();
    },
  });
}

export function invitationsQuery(orgSlug: string) {
  return queryOptions({
    queryKey: invitationsKey(orgSlug),
    queryFn: async () => {
      await fakeRequest(300);
      return invitationStore(orgSlug).list();
    },
  });
}

// The account page and billing keep their own copy of these counts.
function syncMemberCounts(orgSlug: string) {
  const members = memberStore(orgSlug).list();
  const organization = findOrganization(orgSlug);
  accountOrgStore.upsert({
    ...organization,
    roleId: members.find((member) => member.id === CURRENT_MEMBER_ID)?.roleId ?? organization.roleId,
    memberCount: members.length,
    ownerCount: members.filter((member) => member.roleId === OWNER_ROLE_ID).length,
  });
  queryClient.invalidateQueries({ queryKey: accountOrganizationsQuery.queryKey });
  queryClient.invalidateQueries({ queryKey: ["billing", orgSlug] });
}

function syncedMemberStore(orgSlug: string) {
  const store = memberStore(orgSlug);
  return {
    upsert: (member: Member) => {
      store.upsert(member);
      syncMemberCounts(orgSlug);
    },
    remove: (id: string) => {
      store.remove(id);
      syncMemberCounts(orgSlug);
    },
  };
}

export function useSaveMember(orgSlug: string) {
  return useUpsertMutation<Member>(membersKey(orgSlug), syncedMemberStore(orgSlug));
}

export function useRemoveMembers(orgSlug: string) {
  return useRemoveMutation<Member>(membersKey(orgSlug), syncedMemberStore(orgSlug));
}

export function useSaveInvitation(orgSlug: string) {
  return useUpsertMutation<Invitation>(invitationsKey(orgSlug), invitationStore(orgSlug));
}

export function useRevokeInvitations(orgSlug: string) {
  return useRemoveMutation<Invitation>(invitationsKey(orgSlug), invitationStore(orgSlug));
}
