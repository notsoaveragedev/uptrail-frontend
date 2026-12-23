import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { findOrganization } from "@/lib/currentOrg";
import { fakeRequest } from "@/lib/fakeRequest";
import { RESERVED_ORG_SLUGS } from "@/lib/reservedSlugs";
import { accountOrgStore } from "@/mocks/settingsStore";
import { ORG_SETTINGS, TAKEN_ORG_SLUGS } from "@/mocks/workspace";
import type { OrgSettings } from "@/types/workspace";
import { accountOrganizationsQuery } from "./account";

let settings = ORG_SETTINGS;

function orgSettingsKey(orgSlug: string) {
  return ["org-settings", orgSlug] as const;
}

export function orgSettingsQuery(orgSlug: string) {
  return queryOptions({
    queryKey: orgSettingsKey(orgSlug),
    queryFn: async () => {
      await fakeRequest(300);
      const { name, slug } = findOrganization(orgSlug);
      return { ...settings, name, slug };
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
      settings = next;
      accountOrgStore.upsert({ ...findOrganization(orgSlug), name: next.name, slug: next.slug });
      return next;
    },
    onSuccess: (next) => {
      queryClient.setQueryData(orgSettingsKey(next.slug), next);
      return queryClient.invalidateQueries({ queryKey: accountOrganizationsQuery.queryKey });
    },
  });
}
