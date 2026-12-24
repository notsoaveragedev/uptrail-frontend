import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { findOrganization } from "@/lib/currentOrg";
import { fakeRequest } from "@/lib/fakeRequest";
import { initials } from "@/lib/people";
import { RESERVED_ORG_SLUGS } from "@/lib/reservedSlugs";
import { accountOrgStore } from "@/mocks/settingsStore";
import { ORG_SETTINGS, TAKEN_ORG_SLUGS } from "@/mocks/workspace";
import type { OrgSettings } from "@/types/workspace";
import { accountOrganizationsQuery } from "./account";

const settingsByOrg: Record<string, OrgSettings> = {};

function orgSettingsKey(orgSlug: string) {
  return ["org-settings", orgSlug] as const;
}

export function orgSettingsQuery(orgSlug: string) {
  return queryOptions({
    queryKey: orgSettingsKey(orgSlug),
    queryFn: async () => {
      await fakeRequest(300);
      const { id, name, slug } = findOrganization(orgSlug);
      return { ...(settingsByOrg[id] ?? ORG_SETTINGS), name, slug };
    },
  });
}

export function slugAvailabilityQuery(slug: string, currentSlug: string) {
  return queryOptions({
    queryKey: ["org-slug", slug],
    queryFn: async () => {
      await fakeRequest(450);
      const isUsed = TAKEN_ORG_SLUGS.includes(slug) || accountOrgStore.list().some((org) => org.slug === slug);
      return slug === currentSlug || (!isUsed && !RESERVED_ORG_SLUGS.has(slug));
    },
    enabled: slug.length >= 3 && slug !== currentSlug,
    staleTime: 30_000,
  });
}

export function useSaveOrgSettings(orgSlug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (next: OrgSettings) => {
      await fakeRequest(600);
      const organization = findOrganization(orgSlug);
      settingsByOrg[organization.id] = next;
      accountOrgStore.upsert({
        ...organization,
        name: next.name,
        slug: next.slug,
        initials: initials(next.name),
      });
      return next;
    },
    onSuccess: (next) => {
      queryClient.setQueryData(orgSettingsKey(next.slug), next);
      return queryClient.invalidateQueries({ queryKey: accountOrganizationsQuery.queryKey });
    },
  });
}
