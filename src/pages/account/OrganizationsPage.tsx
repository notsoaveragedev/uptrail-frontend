import { useQuery } from "@tanstack/react-query";
import { Button } from "antd";
import { Suspense } from "react";
import { LuBuilding2, LuPlus } from "react-icons/lu";
import { accountOrganizationsQuery } from "@/api/account";
import { AccessRulerHeader } from "@/components/access/AccessRulerHeader";
import { OrganizationRow } from "@/components/account/OrganizationRow";
import { RowsSkeleton } from "@/components/settings/RowsSkeleton";
import { SettingsFrame } from "@/components/settings/SettingsFrame";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLazyDisclosure } from "@/hooks/useLazyDisclosure";
import { useLeaveOrganization } from "@/hooks/useLeaveOrganization";
import { ORGANIZATION_GRID } from "@/lib/account";
import { lastOrg } from "@/lib/currentOrg";
import { plural } from "@/lib/format";
import { lazyComponent } from "@/lib/lazyPage";
import { OWNER_ROLE_ID } from "@/lib/members";
import type { AccountOrganization } from "@/types/account";

const CreateOrganizationModal = lazyComponent(
  () => import("@/components/account/CreateOrganizationModal"),
  "CreateOrganizationModal",
);

export function OrganizationsPage() {
  const { data: organizations } = useQuery(accountOrganizationsQuery);
  const create = useLazyDisclosure();

  return (
    <>
      <title>Organizations · Account · Uptrail</title>
      <SettingsFrame title="Organizations">
        <div className="flex min-h-14 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line p-3 pl-4 md:pl-5">
          <p className="flex-1 text-balance text-ink">{organizations && summary(organizations)}</p>
          <Button type="primary" icon={<LuPlus />} onClick={create.open}>
            New organization
          </Button>
        </div>
        <OrganizationsList organizations={organizations} onCreate={create.open} />
      </SettingsFrame>
      <Suspense fallback={null}>
        {create.hasOpened && <CreateOrganizationModal open={create.isOpen} onClose={create.close} />}
      </Suspense>
    </>
  );
}

function summary(organizations: AccountOrganization[]) {
  const owned = organizations.filter((org) => org.roleId === OWNER_ROLE_ID).length;
  return `${plural(organizations.length, "organization")}, you own ${owned || "none"}`;
}

type OrganizationsListProps = { organizations: AccountOrganization[] | undefined; onCreate: () => void };

function OrganizationsList({ organizations, onCreate }: OrganizationsListProps) {
  const leave = useLeaveOrganization();

  if (!organizations) return <RowsSkeleton rows={4} rowClassName="h-17" />;
  if (organizations.length === 0) {
    return (
      <EmptyState
        icon={<LuBuilding2 />}
        title="You're not in any organization yet"
        description="Create one, or check your email for an invite."
        action={<Button onClick={onCreate}>New organization</Button>}
      />
    );
  }

  const currentSlug = lastOrg().slug;
  return (
    <>
      <div
        className={`grid items-center gap-x-6 border-b border-line bg-panel px-5 pt-2.5 pb-2 text-xs font-medium text-muted max-md:hidden ${ORGANIZATION_GRID}`}
      >
        <span>Organization</span>
        <span>Your role</span>
        <AccessRulerHeader />
      </div>
      <ul className="divide-y divide-line">
        {organizations.map((org, index) => (
          <OrganizationRow
            key={org.id}
            org={org}
            isCurrent={org.slug === currentSlug}
            delayMs={index * 20}
            onLeave={(item) => leave(item, { shouldStay: true })}
          />
        ))}
      </ul>
    </>
  );
}
