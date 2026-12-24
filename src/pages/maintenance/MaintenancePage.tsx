import { useQuery } from "@tanstack/react-query";
import { Suspense, useState } from "react";
import { useParams } from "react-router";
import { maintenanceQuery } from "@/api/maintenance";
import { orgSettingsQuery } from "@/api/org";
import type { MaintenanceDraft } from "@/components/maintenance/MaintenanceDrawer";
import { MaintenanceExplorer } from "@/components/maintenance/MaintenanceExplorer";
import { MetaList } from "@/components/ui/MetaList";
import { PageHeader } from "@/components/ui/PageHeader";
import { useNow } from "@/hooks/useNow";
import { formatElapsed } from "@/lib/format";
import { lazyComponent } from "@/lib/lazyPage";
import { defaultStart, maintenancePhase, nextStart } from "@/lib/maintenance";
import type { MaintenanceWindow } from "@/types/maintenance";

const MaintenanceDrawer = lazyComponent(
  () => import("@/components/maintenance/MaintenanceDrawer"),
  "MaintenanceDrawer",
);

export function MaintenancePage() {
  const { orgSlug = "" } = useParams();
  const { data: windows, dataUpdatedAt } = useQuery(maintenanceQuery(orgSlug));
  useQuery(orgSettingsQuery(orgSlug));
  const now = Math.max(useNow(30_000), dataUpdatedAt);
  const [draft, setDraft] = useState<MaintenanceDraft | null>(null);
  const [hasOpenedDrawer, setHasOpenedDrawer] = useState(false);

  function openDrawer(next: MaintenanceDraft) {
    setHasOpenedDrawer(true);
    setDraft(next);
  }

  return (
    <>
      <title>Maintenance · Uptrail</title>
      <div className="flex flex-col gap-5 pb-12">
        <PageHeader
          title="Maintenance"
          meta={windows ? <MaintenanceSummary windows={windows} now={now} /> : "Loading maintenance"}
        />
        <MaintenanceExplorer
          windows={windows}
          now={now}
          onCreate={(day) => openDrawer({ entry: null, startsAt: defaultStart(day) })}
          onEdit={(entry) => openDrawer({ entry })}
          onDuplicate={(entry) => openDrawer({ entry: null, copyOf: entry, startsAt: defaultStart() })}
        />
      </div>
      <Suspense fallback={null}>
        {hasOpenedDrawer && <MaintenanceDrawer draft={draft} onClose={() => setDraft(null)} />}
      </Suspense>
    </>
  );
}

function MaintenanceSummary({ windows, now }: { windows: MaintenanceWindow[]; now: number }) {
  const activeCount = windows.filter((entry) => maintenancePhase(entry, now) === "active").length;
  const [next] = windows
    .filter((entry) => maintenancePhase(entry, now) === "upcoming")
    .sort((a, b) => nextStart(a, now) - nextStart(b, now));

  return (
    <MetaList>
      <span>
        <span className={`font-mono ${activeCount ? "text-maintenance" : "text-ink"}`}>{activeCount}</span> in progress
      </span>
      {next && (
        <span>
          next: <span className="text-ink">{next.title}</span> in{" "}
          <span className="font-mono text-ink">{formatElapsed(nextStart(next, now) - now)}</span>
        </span>
      )}
    </MetaList>
  );
}
