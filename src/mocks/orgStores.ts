import { findOrganization } from "@/lib/currentOrg";
import { API_KEYS_BY_ORG } from "./apiKeys";
import { AUDIT_EVENTS_BY_ORG } from "./auditLog";
import { createCollectionStore } from "./collectionStore";
import { CUSTOM_ROLES_BY_ORG, INVITATIONS_BY_ORG, membersOf, SYSTEM_ROLES } from "./team";

// Keyed by org id, so renaming the slug keeps the data.
function createOrgStore<Item extends { id: string }>(seedFor: (orgId: string) => Item[]) {
  const stores: Record<string, ReturnType<typeof createCollectionStore<Item>>> = {};

  return (orgSlug: string) => {
    const { id } = findOrganization(orgSlug);
    stores[id] ??= createCollectionStore(seedFor(id));
    return stores[id];
  };
}

export const roleStore = createOrgStore((orgId) => [...SYSTEM_ROLES, ...(CUSTOM_ROLES_BY_ORG[orgId] ?? [])]);
export const memberStore = createOrgStore(membersOf);
export const invitationStore = createOrgStore((orgId) => INVITATIONS_BY_ORG[orgId] ?? []);
export const apiKeyStore = createOrgStore((orgId) => API_KEYS_BY_ORG[orgId] ?? []);
export const auditStore = createOrgStore((orgId) => AUDIT_EVENTS_BY_ORG[orgId] ?? []);
