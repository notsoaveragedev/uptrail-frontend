import { useState } from "react";
import { LuPlus } from "react-icons/lu";
import { useParams } from "react-router";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { PermissionButton } from "@/components/rbac/PermissionButton";
import { NewStatusPageModal } from "@/components/status-pages/NewStatusPageModal";
import { StatusPagesEmpty } from "@/components/status-pages/StatusPagesEmpty";
import { StatusPagesList } from "@/components/status-pages/StatusPagesList";
import { StatusPagesSkeleton } from "@/components/status-pages/StatusPagesSkeleton";
import { StatusPagesSummary } from "@/components/status-pages/StatusPagesSummary";
import { StatusPagesTable } from "@/components/status-pages/StatusPagesTable";
import { useDeleteStatusPageFlow } from "@/components/status-pages/useDeleteStatusPageFlow";
import { PageHeader } from "@/components/ui/PageHeader";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useStatusSnapshots } from "@/hooks/useStatusSnapshots";

export function StatusPagesPage() {
  const { orgSlug = "" } = useParams();
  const isPhone = useMediaQuery("(max-width: 767px)");
  const [isCreating, setIsCreating] = useState(false);
  const rows = useStatusSnapshots(orgSlug);
  const deletePage = useDeleteStatusPageFlow();
  const Rows = isPhone ? StatusPagesList : StatusPagesTable;

  return (
    <>
      <title>Status pages · Uptrail</title>
      <div className="flex flex-col gap-5">
        <PageHeader
          title="Status pages"
          meta={rows && rows.length > 0 && <StatusPagesSummary rows={rows} />}
          actions={
            <PermissionButton
              permission="statuspage:edit"
              type="primary"
              icon={<LuPlus />}
              onClick={() => setIsCreating(true)}
            >
              New status page
            </PermissionButton>
          }
        />
        <div className="overflow-hidden rounded-lg border border-line bg-card">
          <SectionErrorBoundary>
            {!rows && <StatusPagesSkeleton />}
            {rows?.length === 0 && <StatusPagesEmpty onCreate={() => setIsCreating(true)} />}
            {rows && rows.length > 0 && <Rows rows={rows} onDelete={deletePage} />}
          </SectionErrorBoundary>
        </div>
      </div>
      <NewStatusPageModal open={isCreating} onClose={() => setIsCreating(false)} />
    </>
  );
}
