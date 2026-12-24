import { useQuery } from "@tanstack/react-query";
import { accountQuery } from "@/api/account";
import { ProfileForm } from "@/components/account/ProfileForm";
import { RowsSkeleton } from "@/components/settings/RowsSkeleton";
import { SettingsFrame } from "@/components/settings/SettingsFrame";

export function ProfilePage() {
  const { data: account } = useQuery(accountQuery);

  return (
    <>
      <title>Profile · Account · Uptrail</title>
      {account ? (
        <ProfileForm key={account.name + account.timezone} account={account} />
      ) : (
        <SettingsFrame title="Profile">
          <RowsSkeleton rows={5} rowClassName="h-24" />
        </SettingsFrame>
      )}
    </>
  );
}
