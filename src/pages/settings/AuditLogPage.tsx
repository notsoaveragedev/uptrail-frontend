import { LuScrollText } from "react-icons/lu";
import { useParams } from "react-router";
import { AuditExplorer } from "@/components/audit/AuditExplorer";
import { UpgradeButton } from "@/components/billing/UpgradeButton";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { SettingsFrame } from "@/components/settings/SettingsFrame";
import { EmptyState } from "@/components/ui/EmptyState";
import { usePlan } from "@/hooks/usePlan";

export function AuditLogPage() {
  const { orgSlug = "" } = useParams();
  const { plan } = usePlan();

  return (
    <>
      <title>Audit log · Settings · Uptrail</title>
      <SettingsFrame title="Audit log">
        <SectionErrorBoundary>
          {plan === "free" ? (
            <EmptyState
              icon={<LuScrollText />}
              title="The audit log is part of Pro"
              description="See who changed what, with the values before and after, for a full year."
              action={<UpgradeButton orgSlug={orgSlug} />}
            />
          ) : (
            <AuditExplorer />
          )}
        </SectionErrorBoundary>
      </SettingsFrame>
    </>
  );
}
