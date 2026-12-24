import { useQuery } from "@tanstack/react-query";
import { Button } from "antd";
import { LuKeyRound } from "react-icons/lu";
import { useParams } from "react-router";
import { apiKeysQuery } from "@/api/apiKeys";
import { RowsSkeleton } from "@/components/settings/RowsSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { useApiKeyFilters } from "@/hooks/useApiKeyFilters";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useNow } from "@/hooks/useNow";
import { filterApiKeys } from "@/lib/apiKeys";
import { ApiKeysList } from "./ApiKeysList";
import { ApiKeysTable } from "./ApiKeysTable";
import { ApiKeysToolbar } from "./ApiKeysToolbar";

export function ApiKeysExplorer({ onCreate }: { onCreate: () => void }) {
  const { orgSlug = "" } = useParams();
  const now = useNow(60_000);
  const isPhone = useMediaQuery("(max-width: 767px)");
  const { tab, filters } = useApiKeyFilters();
  const { data: keys } = useQuery(apiKeysQuery(orgSlug));
  const visible = filterApiKeys(keys ?? [], tab, filters, now);

  return (
    <>
      <ApiKeysToolbar keys={keys ?? []} now={now} onCreate={onCreate} />
      {!keys ? (
        <RowsSkeleton rows={4} />
      ) : visible.length === 0 ? (
        <KeysEmptyState onCreate={onCreate} />
      ) : isPhone ? (
        <ApiKeysList keys={visible} now={now} />
      ) : (
        <ApiKeysTable keys={visible} now={now} />
      )}
    </>
  );
}

function KeysEmptyState({ onCreate }: { onCreate: () => void }) {
  const { tab, hasFilters, clear } = useApiKeyFilters();
  if (hasFilters) return <EmptyState icon={<LuKeyRound />} title="No keys match these filters" onClear={clear} />;
  if (tab === "inactive") return <EmptyState icon={<LuKeyRound />} title="No revoked or expired keys" />;
  return (
    <EmptyState
      icon={<LuKeyRound />}
      title="No active keys"
      description="Use API keys to manage monitors from CI, Terraform or your own scripts."
      action={<Button onClick={onCreate}>Create key</Button>}
    />
  );
}
