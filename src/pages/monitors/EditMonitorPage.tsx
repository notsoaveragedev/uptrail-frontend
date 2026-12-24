import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { monitorsQuery } from "@/api/monitors";
import { EditMonitorForm } from "@/components/monitor-form/EditMonitorForm";
import { RowsSkeleton } from "@/components/settings/RowsSkeleton";
import { SettingsFrame } from "@/components/settings/SettingsFrame";
import { InAppNotFoundPage } from "@/pages/NotFoundPage";

export function EditMonitorPage() {
  const { orgSlug = "", monitorId = "" } = useParams();
  const { data: monitors } = useQuery(monitorsQuery(orgSlug));

  if (!monitors) return <EditMonitorSkeleton />;

  const monitor = monitors.find((item) => item.id === monitorId);
  if (!monitor) return <InAppNotFoundPage />;

  return (
    <>
      <title>{`Edit ${monitor.name} · Uptrail`}</title>
      <EditMonitorForm key={monitor.id} orgSlug={orgSlug} monitor={monitor} />
    </>
  );
}

function EditMonitorSkeleton() {
  return (
    <>
      <title>Edit monitor · Uptrail</title>
      <SettingsFrame title="Loading monitor">
        <RowsSkeleton rows={6} rowClassName="h-20" />
      </SettingsFrame>
    </>
  );
}
