import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { incidentsQuery } from "@/api/incidents";
import { monitorsQuery } from "@/api/monitors";
import { statusPagesQuery } from "@/api/statusPages";
import { buildStatusSnapshot } from "@/mocks/statusSnapshot";

export function useStatusSnapshots(orgSlug: string) {
  const { data: pages } = useQuery(statusPagesQuery(orgSlug));
  const { data: monitors } = useQuery(monitorsQuery(orgSlug));
  const { data: incidents } = useQuery(incidentsQuery(orgSlug));

  return useMemo(() => {
    if (!pages || !monitors || !incidents) return undefined;
    return pages.map((page) => ({ page, snapshot: buildStatusSnapshot(page, monitors, incidents) }));
  }, [pages, monitors, incidents]);
}

export type PageWithSnapshot = NonNullable<ReturnType<typeof useStatusSnapshots>>[number];
