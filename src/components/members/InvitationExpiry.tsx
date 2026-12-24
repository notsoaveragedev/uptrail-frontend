import { ExpiresIn } from "@/components/ui/ExpiresIn";
import { formatAgo } from "@/lib/format";
import { isInvitationExpired } from "@/lib/members";
import type { Invitation } from "@/types/member";

export function InvitationExpiry({ invitation, now }: { invitation: Invitation; now: number }) {
  if (!isInvitationExpired(invitation, now)) return <ExpiresIn expiresAt={invitation.expiresAt} />;
  return <span className="text-xs text-down">Expired {formatAgo(invitation.expiresAt, now)}</span>;
}
