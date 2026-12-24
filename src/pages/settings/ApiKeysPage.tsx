import { Suspense } from "react";
import { ApiKeysExplorer } from "@/components/api-keys/ApiKeysExplorer";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { SettingsFrame } from "@/components/settings/SettingsFrame";
import { useLazyDisclosure } from "@/hooks/useLazyDisclosure";
import { lazyComponent } from "@/lib/lazyPage";

const CreateApiKeyModal = lazyComponent(() => import("@/components/api-keys/CreateApiKeyModal"), "CreateApiKeyModal");

export function ApiKeysPage() {
  const createKey = useLazyDisclosure();

  return (
    <>
      <title>API keys · Settings · Uptrail</title>
      <SettingsFrame title="API keys">
        <SectionErrorBoundary>
          <ApiKeysExplorer onCreate={createKey.open} />
        </SectionErrorBoundary>
      </SettingsFrame>
      <Suspense fallback={null}>
        {createKey.hasOpened && <CreateApiKeyModal open={createKey.isOpen} onClose={createKey.close} />}
      </Suspense>
    </>
  );
}
