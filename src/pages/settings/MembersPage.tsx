import { Suspense } from "react";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { MembersExplorer } from "@/components/members/MembersExplorer";
import { SettingsFrame } from "@/components/settings/SettingsFrame";
import { useLazyDisclosure } from "@/hooks/useLazyDisclosure";
import { lazyComponent } from "@/lib/lazyPage";

const InviteMembersModal = lazyComponent(() => import("@/components/members/InviteMembersModal"), "InviteMembersModal");

export function MembersPage() {
  const invite = useLazyDisclosure();

  return (
    <>
      <title>Members · Settings · Uptrail</title>
      <SettingsFrame title="Members">
        <SectionErrorBoundary>
          <MembersExplorer onInvite={invite.open} />
        </SectionErrorBoundary>
      </SettingsFrame>
      <Suspense fallback={null}>
        {invite.hasOpened && <InviteMembersModal open={invite.isOpen} onClose={invite.close} />}
      </Suspense>
    </>
  );
}
