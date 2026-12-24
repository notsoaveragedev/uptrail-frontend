import { useParams } from "react-router";
import { useSaveApiKey } from "@/api/apiKeys";
import { useConfirm } from "@/hooks/useConfirm";
import { useToast } from "@/hooks/useToast";
import { formatAgo } from "@/lib/format";
import type { ApiKey } from "@/types/apiKey";

export function useRevokeKey() {
  const { orgSlug = "" } = useParams();
  const toast = useToast();
  const confirm = useConfirm();
  const save = useSaveApiKey(orgSlug);

  return async (key: ApiKey) => {
    const lastUse = key.lastUsedAt
      ? `It was last used ${formatAgo(key.lastUsedAt, Date.now())}${key.lastUsedIp ? ` from ${key.lastUsedIp}` : ""}.`
      : "It was never used.";
    const isConfirmed = await confirm({
      title: `Revoke ${key.name}?`,
      description: `Requests using ${key.prefix}… fail right away. This can't be undone. ${lastUse}`,
      confirmLabel: "Revoke key",
      isDanger: true,
    });
    if (!isConfirmed) return;
    save.mutate({ ...key, revokedAt: Date.now() });
    toast.success("Key revoked", key.name);
  };
}
