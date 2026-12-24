import { useQuery } from "@tanstack/react-query";
import { Button, Tooltip } from "antd";
import type { ReactNode } from "react";
import { accountQuery, securityQuery, sessionsQuery, useRevokeSessions } from "@/api/account";
import { SessionsList } from "@/components/account/SessionsList";
import { SignInMethods } from "@/components/account/SignInMethods";
import { TwoFactorRows } from "@/components/account/TwoFactorRows";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { RowsSkeleton } from "@/components/settings/RowsSkeleton";
import { SettingsFrame } from "@/components/settings/SettingsFrame";
import { useConfirm } from "@/hooks/useConfirm";
import { useToast } from "@/hooks/useToast";
import { SESSION_MAX_DAYS, signInSummary } from "@/lib/account";
import { plural } from "@/lib/format";
import type { AuthSession } from "@/types/account";

export function SecurityPage() {
  const { data: security } = useQuery(securityQuery);
  const { data: account } = useQuery(accountQuery);
  const { data: sessions } = useQuery(sessionsQuery);

  return (
    <>
      <title>Security · Account · Uptrail</title>
      <SettingsFrame title="Signing in">
        {security && account ? (
          <>
            <FrameIntro title="How you sign in" description={signInSummary(security)} />
            <SignInMethods security={security} />
            <TwoFactorRows security={security} email={account.email} />
          </>
        ) : (
          <RowsSkeleton rows={5} rowClassName="h-16" />
        )}
      </SettingsFrame>
      <SectionErrorBoundary>
        <SessionsFrame sessions={sessions} />
      </SectionErrorBoundary>
    </>
  );
}

type FrameIntroProps = { title: string; description: string; action?: ReactNode };

function FrameIntro({ title, description, action }: FrameIntroProps) {
  return (
    <div className="flex min-h-14 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line p-3 pl-4 md:pl-5">
      <h3 className="font-medium text-ink">{title}</h3>
      <p className="min-w-0 flex-1 text-muted max-sm:order-last max-sm:basis-full">{description}</p>
      {action && <span className="ml-auto">{action}</span>}
    </div>
  );
}

function SessionsFrame({ sessions }: { sessions: AuthSession[] | undefined }) {
  const toast = useToast();
  const confirm = useConfirm();
  const revoke = useRevokeSessions();
  const others = sessions?.filter((session) => !session.isCurrent) ?? [];

  async function signOutOthers() {
    const isConfirmed = await confirm({
      title: `Sign out of ${plural(others.length, "other session")}?`,
      description: "Every other device is signed out right away. This one stays signed in.",
      confirmLabel: "Sign out others",
      isDanger: true,
    });
    if (!isConfirmed) return;
    revoke.mutate(others.map((session) => session.id));
    toast.success(`Signed out of ${plural(others.length, "session")}`);
  }

  return (
    <SettingsFrame title="Active sessions">
      <FrameIntro
        title={sessions ? `Signed in on ${plural(sessions.length, "device")}` : "Signed in"}
        description={`Each one ends ${SESSION_MAX_DAYS} days after signing in, or sooner if you sign it out.`}
        action={
          <Tooltip title={others.length ? null : "No other active sessions"}>
            <Button disabled={!others.length} onClick={signOutOthers}>
              Sign out all others
            </Button>
          </Tooltip>
        }
      />
      {sessions ? <SessionsList sessions={sessions} /> : <RowsSkeleton rows={4} rowClassName="h-16" />}
    </SettingsFrame>
  );
}
