import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { LuScrollText } from "react-icons/lu";
import { useParams, useSearchParams } from "react-router";
import { auditLogQuery } from "@/api/auditLog";
import { RowsSkeleton } from "@/components/settings/RowsSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { useFilterParams } from "@/hooks/useFilterParams";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useNow } from "@/hooks/useNow";
import { useWindowKeydown } from "@/hooks/useWindowKeydown";
import { AUDIT_FILTER_KEYS, AUDIT_RANGE_LABELS, filterAuditEvents, readAuditFilters } from "@/lib/audit";
import { isTypingTarget } from "@/lib/dom";
import { writeParam } from "@/lib/searchParams";
import { AuditEventDrawer } from "./AuditEventDrawer";
import { AuditList } from "./AuditList";
import { AuditTable } from "./AuditTable";
import { AuditToolbar } from "./AuditToolbar";

export function AuditExplorer() {
  const { orgSlug = "" } = useParams();
  const now = useNow(60_000);
  const isPhone = useMediaQuery("(max-width: 767px)");
  const [searchParams, setSearchParams] = useSearchParams();
  const { filters, clear } = useFilterParams(AUDIT_FILTER_KEYS, readAuditFilters);
  const { data: events } = useQuery(auditLogQuery(orgSlug));
  const visible = filterAuditEvents(events ?? [], filters, now);
  // Local state keeps held-down J/K keys instant; the URL follows for sharing.
  const [activeId, setActiveId] = useState(() => searchParams.get("event"));
  const active = events?.find((event) => event.id === activeId);
  const activeIndex = visible.findIndex((event) => event.id === activeId);
  const newer = visible[activeIndex - 1];
  const older = activeIndex === -1 ? undefined : visible[activeIndex + 1];

  function open(id: string | null) {
    setActiveId(id);
    setSearchParams((params) => writeParam(params, "event", id), { replace: true });
  }

  function close() {
    open(null);
    document.querySelector<HTMLElement>(`[data-audit-id="${activeId}"]`)?.focus();
  }

  useWindowKeydown((event) => {
    if (!active || isTypingTarget(event.target)) return;
    const next = { j: older, ArrowDown: older, k: newer, ArrowUp: newer }[event.key];
    if (!next) return;
    open(next.id);
    event.preventDefault();
  });

  return (
    <>
      <AuditToolbar events={events ?? []} visible={visible} now={now} />
      {events && (
        <p className="border-b border-line bg-panel px-4 py-2 text-xs text-muted">
          <span className="text-ink">{visible.length.toLocaleString("en-US")} events</span>,{" "}
          {AUDIT_RANGE_LABELS[filters.range]}. Kept for 1 year and can't be edited.
        </p>
      )}
      {!events ? (
        <RowsSkeleton rows={12} rowClassName="h-10" />
      ) : visible.length === 0 ? (
        <EmptyState icon={<LuScrollText />} title="No events match these filters" onClear={clear} />
      ) : isPhone ? (
        <AuditList events={visible} now={now} onOpen={open} />
      ) : (
        <AuditTable events={visible} activeId={activeId} onOpen={open} />
      )}
      <AuditEventDrawer
        event={active}
        onClose={close}
        onNewer={newer && (() => open(newer.id))}
        onOlder={older && (() => open(older.id))}
      />
    </>
  );
}
