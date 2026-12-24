import { Button, Tooltip } from "antd";
import { LuMonitor, LuSmartphone, LuTriangleAlert } from "react-icons/lu";
import { useRevokeSessions } from "@/api/account";
import { LastActive } from "@/components/members/LastActive";
import { RhythmLane } from "@/components/maintenance/RhythmLane";
import { useConfirm } from "@/hooks/useConfirm";
import { useNow } from "@/hooks/useNow";
import { useToast } from "@/hooks/useToast";
import { deviceLabel, isUnusualLocation, SESSION_MAX_DAYS } from "@/lib/account";
import { DAY_MS, formatRemaining } from "@/lib/dates";
import { formatAgo, formatDateTime } from "@/lib/format";
import type { AuthSession } from "@/types/account";

const SESSION_GRID =
  "md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_8rem_4.5rem_4.5rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_16rem_5.5rem_5rem]";

export function SessionsList({ sessions }: { sessions: AuthSession[] }) {
  const toast = useToast();
  const confirm = useConfirm();
  const revoke = useRevokeSessions();

  async function signOut(session: AuthSession) {
    const isConfirmed = await confirm({
      title: `Sign out ${deviceLabel(session)}?`,
      description: `That device is signed out right away. Last used from ${session.location}.`,
      confirmLabel: "Sign out device",
      isDanger: true,
    });
    if (!isConfirmed) return;
    revoke.mutate([session.id]);
    toast.success("Device signed out", deviceLabel(session));
  }

  return (
    <>
      <div
        className={`grid items-center gap-x-6 border-b border-line bg-panel px-5 py-2 text-xs font-medium text-muted max-md:hidden ${SESSION_GRID}`}
      >
        <span>Device</span>
        <span>Location</span>
        <span className="flex justify-between">
          <span>{SESSION_MAX_DAYS} days ago</span>
          <span>Now</span>
        </span>
        <span>Last active</span>
      </div>
      <ul className="divide-y divide-line">
        {sessions.map((session, index) => (
          <SessionRow
            key={session.id}
            session={session}
            isUnusual={isUnusualLocation(session, sessions)}
            delayMs={index * 30}
            onSignOut={() => signOut(session)}
          />
        ))}
      </ul>
    </>
  );
}

type SessionRowProps = { session: AuthSession; isUnusual: boolean; delayMs: number; onSignOut: () => void };

function SessionRow({ session, isUnusual, delayMs, onSignOut }: SessionRowProps) {
  const now = useNow(60_000);
  const Icon = session.device === "mobile" ? LuSmartphone : LuMonitor;
  const endsIn = formatRemaining(session.createdAt + SESSION_MAX_DAYS * DAY_MS - now);
  const lastSeenAt = session.isCurrent ? now : session.lastSeenAt;

  return (
    <li
      className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2.5 px-4 py-3 md:px-5 ${SESSION_GRID}`}
    >
      <span className="flex min-w-0 items-center gap-3">
        <Icon aria-hidden className="size-4.5 shrink-0 text-muted" />
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-medium text-ink">{deviceLabel(session)}</span>
          <span className="truncate text-xs text-muted">
            {session.isCurrent ? "This device" : `${session.browser}, ${session.os}`}
          </span>
        </span>
      </span>
      <span className="flex min-w-0 flex-col max-md:order-2">
        <span className="truncate text-ink">{session.location}</span>
        {isUnusual && (
          <span className="flex items-center gap-1 text-xs text-degraded">
            <LuTriangleAlert aria-hidden className="size-3 shrink-0" />
            Not your usual country
          </span>
        )}
        <span className="font-mono text-xs text-muted">{session.ip}</span>
      </span>
      <Tooltip title={`Signed in ${formatDateTime(session.createdAt)}. Ends in ${endsIn} at the latest.`}>
        <span className="h-7 max-md:order-4 max-md:col-span-2">
          <RhythmLane
            lane={{ start: now - SESSION_MAX_DAYS * DAY_MS, end: now }}
            runs={[{ start: session.createdAt, end: lastSeenAt, isClash: isUnusual }]}
            fill={session.isCurrent ? "bg-ink" : "bg-muted"}
            label={`Signed in ${formatAgo(session.createdAt, now)}, ends in ${endsIn} at the latest`}
            delayMs={delayMs}
          />
        </span>
      </Tooltip>
      <span className="max-md:order-3 max-md:justify-self-end">
        <LastActive timestamp={lastSeenAt} />
      </span>
      <span className="justify-self-end max-md:order-1">
        {!session.isCurrent && (
          <Button size="small" aria-label={`Sign out ${deviceLabel(session)}`} onClick={onSignOut}>
            Sign out
          </Button>
        )}
      </span>
    </li>
  );
}
