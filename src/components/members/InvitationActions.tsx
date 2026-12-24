import { Button, Tooltip } from "antd";
import { LuLink, LuRotateCw, LuX } from "react-icons/lu";
import { useCopy } from "@/hooks/useCopy";
import { isInvitationExpired } from "@/lib/members";
import type { Invitation } from "@/types/member";
import { useMemberActions } from "./useMemberActions";

type InvitationActionsProps = { invitation: Invitation; now: number; className?: string };

export function InvitationActions({ invitation, now, className = "" }: InvitationActionsProps) {
  const copy = useCopy();
  const actions = useMemberActions();
  const isExpired = isInvitationExpired(invitation, now);

  return (
    <div className={`flex justify-end gap-1 ${isExpired ? "" : className}`}>
      {isExpired ? (
        <Button size="small" onClick={() => actions.resend(invitation)}>
          Resend
        </Button>
      ) : (
        <>
          <Tooltip title="Resend">
            <Button
              type="text"
              size="small"
              aria-label={`Resend invite to ${invitation.email}`}
              icon={<LuRotateCw />}
              onClick={() => actions.resend(invitation)}
            />
          </Tooltip>
          <Tooltip title="Copy invite link">
            <Button
              type="text"
              size="small"
              aria-label={`Copy invite link for ${invitation.email}`}
              icon={<LuLink />}
              onClick={() => copy(`${window.location.origin}/invite/${invitation.id}`, "Invite link copied")}
            />
          </Tooltip>
        </>
      )}
      <Tooltip title="Revoke">
        <Button
          type="text"
          size="small"
          danger
          aria-label={`Revoke invite for ${invitation.email}`}
          icon={<LuX />}
          onClick={() => actions.revoke(invitation)}
        />
      </Tooltip>
    </div>
  );
}
