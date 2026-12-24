import { useQuery } from "@tanstack/react-query";
import { accountQuery, notificationPreferencesQuery } from "@/api/account";
import { NotificationPreferencesForm } from "@/components/account/NotificationPreferencesForm";
import { RowsSkeleton } from "@/components/settings/RowsSkeleton";
import { SettingsFrame } from "@/components/settings/SettingsFrame";

export function NotificationPreferencesPage() {
  const { data: preferences } = useQuery(notificationPreferencesQuery);
  const { data: account } = useQuery(accountQuery);

  return (
    <>
      <title>Notifications · Account · Uptrail</title>
      {preferences && account ? (
        <NotificationPreferencesForm
          key={JSON.stringify(preferences)}
          preferences={preferences}
          email={account.email}
          timezone={account.timezone}
        />
      ) : (
        <SettingsFrame title="Notifications">
          <RowsSkeleton rows={9} rowClassName="h-16" />
        </SettingsFrame>
      )}
    </>
  );
}
