import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { orgSettingsQuery } from "@/api/org";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { GeneralSettingsForm } from "@/components/settings/GeneralSettingsForm";
import { RowsSkeleton } from "@/components/settings/RowsSkeleton";
import { SettingsFrame } from "@/components/settings/SettingsFrame";

export function GeneralSettingsPage() {
  return (
    <>
      <title>General · Settings · Uptrail</title>
      <SectionErrorBoundary>
        <GeneralSettings />
      </SectionErrorBoundary>
    </>
  );
}

function GeneralSettings() {
  const { orgSlug = "" } = useParams();
  const { data: settings } = useQuery(orgSettingsQuery(orgSlug));

  if (settings) return <GeneralSettingsForm key={JSON.stringify(settings)} settings={settings} />;
  return (
    <SettingsFrame title="General">
      <RowsSkeleton rows={5} rowClassName="h-24" />
    </SettingsFrame>
  );
}
