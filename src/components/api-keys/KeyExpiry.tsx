import { LuTriangleAlert } from "react-icons/lu";
import { ExpiresIn } from "@/components/ui/ExpiresIn";
import { apiKeyStatus } from "@/lib/apiKeys";
import { DAY_MS, isExpiringSoon } from "@/lib/dates";
import { formatDay } from "@/lib/format";
import type { ApiKey } from "@/types/apiKey";

const WARN_WITHIN_MS = 14 * DAY_MS;

export function KeyExpiry({ apiKey, now }: { apiKey: ApiKey; now: number }) {
  const status = apiKeyStatus(apiKey, now);
  if (status === "revoked") {
    return <span className="text-xs text-down">Revoked {formatDay(apiKey.revokedAt ?? now)}</span>;
  }
  if (apiKey.expiresAt === null) return <span className="text-xs text-muted">Never expires</span>;
  if (status === "expired") {
    return <span className="text-xs text-degraded">Expired {formatDay(apiKey.expiresAt)}</span>;
  }

  return (
    <span className="flex items-center gap-1.5">
      {isExpiringSoon(apiKey.expiresAt, now, WARN_WITHIN_MS) && (
        <LuTriangleAlert aria-label="Expires soon" className="size-3.5 shrink-0 text-degraded" />
      )}
      <ExpiresIn expiresAt={apiKey.expiresAt} warnWithinMs={WARN_WITHIN_MS} />
    </span>
  );
}
