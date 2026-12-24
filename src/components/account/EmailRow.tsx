import { Button } from "antd";
import { useSaveAccount } from "@/api/account";
import { SettingsRow } from "@/components/settings/SettingsRow";
import { useToast } from "@/hooks/useToast";
import type { Account } from "@/types/account";

export function EmailRow({ account, onChange }: { account: Account; onChange: () => void }) {
  return (
    <SettingsRow title="Email" description="Used to sign in and for alert emails.">
      <div className="flex flex-col gap-3">
        <div className="flex min-h-8 flex-wrap items-center justify-between gap-3">
          <span className="min-w-0 break-all text-ink">{account.email}</span>
          {!account.pendingEmail && <Button onClick={onChange}>Change email</Button>}
        </div>
        {account.pendingEmail && <PendingEmail account={account} pendingEmail={account.pendingEmail} />}
      </div>
    </SettingsRow>
  );
}

function PendingEmail({ account, pendingEmail }: { account: Account; pendingEmail: string }) {
  const toast = useToast();
  const save = useSaveAccount();

  async function cancel() {
    await save.mutateAsync({ ...account, pendingEmail: null });
    toast.info("Email change cancelled", `You still sign in with ${account.email}.`);
  }

  return (
    <div className="flex flex-col gap-3 border-t border-line pt-3">
      <p className="text-muted">
        <span className="break-all text-ink">{pendingEmail}</span> takes over once you open the link we sent there.
      </p>
      <div className="flex gap-2">
        <Button size="small" onClick={() => toast.success("Link sent again", pendingEmail)}>
          Resend link
        </Button>
        <Button size="small" type="text" loading={save.isPending} onClick={cancel}>
          Cancel change
        </Button>
      </div>
    </div>
  );
}
