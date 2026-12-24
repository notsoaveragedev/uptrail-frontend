import { Button, Tooltip } from "antd";
import { Suspense } from "react";
import type { IconType } from "react-icons";
import { FaGithub } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { LuKeyRound } from "react-icons/lu";
import { useSaveSecurity } from "@/api/account";
import { TimeAgo } from "@/components/monitors/TimeAgo";
import { useConfirm } from "@/hooks/useConfirm";
import { useLazyDisclosure } from "@/hooks/useLazyDisclosure";
import { useToast } from "@/hooks/useToast";
import { canUnlinkProvider, linkProvider } from "@/lib/account";
import { formatDay } from "@/lib/format";
import { lazyComponent } from "@/lib/lazyPage";
import type { OAuthProvider, SecurityState } from "@/types/account";
import { SignInPath } from "./SignInPath";

const ChangePasswordModal = lazyComponent(() => import("./ChangePasswordModal"), "ChangePasswordModal");

const PROVIDERS: { key: OAuthProvider; label: string; icon: IconType; handle: string }[] = [
  { key: "github", label: "GitHub", icon: FaGithub, handle: "meera-iyer" },
  { key: "google", label: "Google", icon: FcGoogle, handle: "meera@pixelcraft.io" },
];

export function SignInMethods({ security }: { security: SecurityState }) {
  const toast = useToast();
  const confirm = useConfirm();
  const save = useSaveSecurity();
  const password = useLazyDisclosure();
  const hasSecondStep = security.twoFactorEnabledAt !== null;
  const unlinkCheck = canUnlinkProvider(security);

  function connect(provider: (typeof PROVIDERS)[number]) {
    save.mutate(linkProvider(security, provider.key, provider.handle));
    toast.success(`${provider.label} connected`, `You can now sign in with ${provider.label}.`);
  }

  async function disconnect(provider: (typeof PROVIDERS)[number]) {
    const isConfirmed = await confirm({
      title: `Disconnect ${provider.label}?`,
      description: `You won't be able to sign in with ${provider.label} until you connect it again.`,
      confirmLabel: "Disconnect",
      isDanger: true,
    });
    if (!isConfirmed) return;
    save.mutate({ ...security, connected: security.connected.filter((item) => item.provider !== provider.key) });
    toast.success(`${provider.label} disconnected`);
  }

  return (
    <ul className="divide-y divide-line">
      {security.hasPassword && (
        <SignInPath
          icon={<LuKeyRound className="size-4.5 text-muted" />}
          title="Password"
          detail={
            <>
              Changed <TimeAgo timestamp={security.passwordChangedAt} intervalMs={60_000} />
            </>
          }
          isLinked
          hasSecondStep={hasSecondStep}
          action={<Button onClick={password.open}>Change</Button>}
        />
      )}
      {PROVIDERS.map((provider) => {
        const linked = security.connected.find((item) => item.provider === provider.key);
        const Icon = provider.icon;
        return (
          <SignInPath
            key={provider.key}
            icon={<Icon className="size-4.5" />}
            title={provider.label}
            detail={linked ? `${linked.handle}, since ${formatDay(linked.linkedAt)}` : "Not connected"}
            isLinked={linked !== undefined}
            hasSecondStep={hasSecondStep}
            action={
              linked ? (
                <Tooltip title={unlinkCheck.reason}>
                  <Button
                    aria-label={`Disconnect ${provider.label}`}
                    disabled={!unlinkCheck.allowed}
                    onClick={() => disconnect(provider)}
                  >
                    Disconnect
                  </Button>
                </Tooltip>
              ) : (
                <Button aria-label={`Connect ${provider.label}`} onClick={() => connect(provider)}>
                  Connect
                </Button>
              )
            }
          />
        );
      })}
      <Suspense fallback={null}>
        {password.hasOpened && (
          <ChangePasswordModal security={security} open={password.isOpen} onClose={password.close} />
        )}
      </Suspense>
    </ul>
  );
}
