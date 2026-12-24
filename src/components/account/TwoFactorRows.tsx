import { Button, Modal } from "antd";
import { Suspense, useState } from "react";
import { useSaveSecurity } from "@/api/account";
import { ActionRow } from "@/components/settings/SettingsRow";
import { TickMeter } from "@/components/ui/TickMeter";
import { useConfirm } from "@/hooks/useConfirm";
import { useLazyDisclosure } from "@/hooks/useLazyDisclosure";
import { useToast } from "@/hooks/useToast";
import { BACKUP_CODE_COUNT, backupCodeFill, generateBackupCodes } from "@/lib/account";
import { formatDay } from "@/lib/format";
import { lazyComponent } from "@/lib/lazyPage";
import type { SecurityState } from "@/types/account";
import { BackupCodesPanel } from "./BackupCodesPanel";

const TwoFactorSetupModal = lazyComponent(() => import("./TwoFactorSetupModal"), "TwoFactorSetupModal");

type TwoFactorRowsProps = { security: SecurityState; email: string };

export function TwoFactorRows({ security, email }: TwoFactorRowsProps) {
  const toast = useToast();
  const confirm = useConfirm();
  const save = useSaveSecurity();
  const setup = useLazyDisclosure();

  async function disable() {
    const isConfirmed = await confirm({
      title: "Turn off two-factor authentication?",
      description: "Anyone with your password could sign in. Confirm your password to continue.",
      confirmLabel: "Turn off 2FA",
      isDanger: true,
      requirePassword: true,
    });
    if (!isConfirmed) return;
    await save.mutateAsync({ ...security, twoFactorEnabledAt: null, backupCodesRemaining: 0 });
    toast.warning("2FA turned off", "Your backup codes no longer work.");
  }

  function enable() {
    save.mutate({ ...security, twoFactorEnabledAt: Date.now(), backupCodesRemaining: BACKUP_CODE_COUNT });
    toast.success("2FA is on", "You'll enter a code from your app when you sign in.");
  }

  return (
    <div className="divide-y divide-line border-t border-line">
      <ActionRow
        title={`Two-factor authentication is ${security.twoFactorEnabledAt ? "on" : "off"}`}
        description={
          security.twoFactorEnabledAt
            ? `On since ${formatDay(security.twoFactorEnabledAt)}. You enter a code from your app after signing in.`
            : "Turn it on so a stolen password isn't enough. You need an authenticator app."
        }
        action={
          security.twoFactorEnabledAt ? (
            <Button onClick={disable}>Turn off</Button>
          ) : (
            <Button type="primary" onClick={setup.open}>
              Turn on 2FA
            </Button>
          )
        }
      />
      {security.twoFactorEnabledAt && <BackupCodesRow security={security} />}
      <Suspense fallback={null}>
        {setup.hasOpened && (
          <TwoFactorSetupModal open={setup.isOpen} email={email} onClose={setup.close} onEnabled={enable} />
        )}
      </Suspense>
    </div>
  );
}

function BackupCodesRow({ security }: { security: SecurityState }) {
  const toast = useToast();
  const confirm = useConfirm();
  const save = useSaveSecurity();
  const [codes, setCodes] = useState<string[] | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const remaining = security.backupCodesRemaining;

  async function regenerate() {
    const isConfirmed = await confirm({
      title: "Generate new backup codes?",
      description: "Your current codes stop working right away. Enter your password to continue.",
      confirmLabel: "Generate codes",
      isDanger: true,
      requirePassword: true,
    });
    if (!isConfirmed) return;
    await save.mutateAsync({ ...security, backupCodesRemaining: BACKUP_CODE_COUNT });
    setIsSaved(false);
    setCodes(generateBackupCodes(BACKUP_CODE_COUNT));
  }

  return (
    <>
      <ActionRow
        title="Backup codes"
        description={
          <span className="flex items-center gap-2.5">
            <TickMeter
              value={remaining}
              total={BACKUP_CODE_COUNT}
              fillClassName={backupCodeFill(remaining)}
              label={`${remaining} of ${BACKUP_CODE_COUNT} backup codes left`}
            />
            {remaining} of {BACKUP_CODE_COUNT} left, for when you don't have your phone
          </span>
        }
        action={<Button onClick={regenerate}>Generate new codes</Button>}
      />
      <Modal
        open={codes !== null}
        title="Your new backup codes"
        closable={false}
        mask={{ closable: false }}
        width="32rem"
        footer={
          <Button
            type="primary"
            disabled={!isSaved}
            onClick={() => {
              setCodes(null);
              toast.success("New backup codes saved");
            }}
          >
            Done
          </Button>
        }
      >
        {codes && <BackupCodesPanel codes={codes} isSaved={isSaved} onSavedChange={setIsSaved} />}
      </Modal>
    </>
  );
}
