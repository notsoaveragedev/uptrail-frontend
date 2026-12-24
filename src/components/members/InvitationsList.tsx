import { RoleName } from "@/components/settings/RoleName";
import { useNow } from "@/hooks/useNow";
import { usePermission } from "@/hooks/usePermission";
import { findRole } from "@/lib/members";
import type { Invitation } from "@/types/member";
import type { Role } from "@/types/rbac";
import { InvitationActions } from "./InvitationActions";
import { InvitationExpiry } from "./InvitationExpiry";

export function InvitationsList({ invitations, roles }: { invitations: Invitation[]; roles: Role[] }) {
  const now = useNow(60_000);
  const canInvite = usePermission("member:invite");

  return (
    <ul className="divide-y divide-line">
      {invitations.map((invitation) => (
        <li key={invitation.id} className="flex flex-col gap-1.5 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <span className="min-w-0 truncate font-medium text-ink">{invitation.email}</span>
            {canInvite.allowed && <InvitationActions invitation={invitation} now={now} />}
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="min-w-0 truncate text-xs text-muted">
              <RoleName role={findRole(roles, invitation.roleId)} />, invited by {invitation.invitedBy}
            </span>
            <span className="shrink-0">
              <InvitationExpiry invitation={invitation} now={now} />
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
