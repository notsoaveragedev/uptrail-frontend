import { Button } from "antd";
import { AccessRuler } from "@/components/access/AccessRuler";
import { TimeAgo } from "@/components/monitors/TimeAgo";
import { apiKeyStatus } from "@/lib/apiKeys";
import type { ApiKey } from "@/types/apiKey";
import { KeyExpiry } from "./KeyExpiry";
import { useRevokeKey } from "./useRevokeKey";

export function ApiKeysList({ keys, now }: { keys: ApiKey[]; now: number }) {
  const revoke = useRevokeKey();

  return (
    <ul className="divide-y divide-line">
      {keys.map((key) => (
        <li key={key.id} className="flex flex-col gap-2.5 px-4 py-3">
          <div className="flex items-start justify-between gap-3">
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-medium text-ink">{key.name}</span>
              <span className="truncate font-mono text-xs text-muted">{key.prefix}…</span>
            </span>
            <span className="shrink-0 pt-0.5">
              <KeyExpiry apiKey={key} now={now} />
            </span>
          </div>
          <AccessRuler permissions={new Set(key.permissions)} />
          <div className="flex min-h-6 items-center justify-between gap-3 text-xs text-muted">
            <span>{key.lastUsedAt ? <LastUsed timestamp={key.lastUsedAt} /> : "Never used"}</span>
            {apiKeyStatus(key, now) === "active" && (
              <Button size="small" danger onClick={() => revoke(key)}>
                Revoke
              </Button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function LastUsed({ timestamp }: { timestamp: number }) {
  return (
    <>
      Last used <TimeAgo timestamp={timestamp} intervalMs={60_000} />
    </>
  );
}
