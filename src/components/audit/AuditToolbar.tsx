import { Button, Segmented } from "antd";
import { LuDownload } from "react-icons/lu";
import { FacetFilter } from "@/components/monitors-list/FacetFilter";
import { ResetFiltersButton } from "@/components/ui/ResetFiltersButton";
import { ToolbarDivider } from "@/components/ui/ToolbarDivider";
import { ToolbarSearch } from "@/components/ui/ToolbarSearch";
import { useFilterParams } from "@/hooks/useFilterParams";
import { useToast } from "@/hooks/useToast";
import {
  AUDIT_FILTER_KEYS,
  AUDIT_RANGES,
  auditCsv,
  auditEventsInRange,
  DEFAULT_AUDIT_RANGE,
  readAuditFilters,
  RESOURCE_LABELS,
} from "@/lib/audit";
import { downloadBlob } from "@/lib/download";
import { countBy } from "@/lib/list";
import type { AuditEvent } from "@/types/audit";
import { AuditAction } from "./AuditAction";

type AuditToolbarProps = {
  events: AuditEvent[];
  visible: AuditEvent[];
  now: number;
};

export function AuditToolbar({ events, visible, now }: AuditToolbarProps) {
  const toast = useToast();
  const { filters, hasFilters, setParam, clear } = useFilterParams(AUDIT_FILTER_KEYS, readAuditFilters);
  const inRange = auditEventsInRange(events, filters.range, now);
  const actorCounts = countBy(inRange, (event) => event.actor.name);
  const actionCounts = countBy(inRange, (event) => event.action);
  const resourceCounts = countBy(inRange, (event) => event.resource.type);

  function exportCsv() {
    downloadBlob(new Blob([auditCsv(visible)], { type: "text/csv" }), `uptrail-audit-log-${filters.range}.csv`);
    toast.success("Audit log exported", `${visible.length.toLocaleString("en-US")} events`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
      <Segmented
        aria-label="Time range"
        value={filters.range}
        onChange={(range) => setParam("range", range, DEFAULT_AUDIT_RANGE)}
        options={AUDIT_RANGES.map((range) => ({ value: range, label: range }))}
      />
      <span className="max-sm:hidden">
        <ToolbarDivider />
      </span>
      <FacetFilter
        label="Actor"
        selected={filters.actors}
        onChange={(values) => setParam("actor", values)}
        options={Object.keys(actorCounts)
          .sort()
          .map((name) => ({ value: name, label: name, count: actorCounts[name] }))}
      />
      <FacetFilter
        label="Action"
        selected={filters.actions}
        onChange={(values) => setParam("action", values)}
        options={Object.keys(actionCounts)
          .sort()
          .map((action) => ({
            value: action,
            label: <AuditAction action={action} />,
            searchText: action,
            count: actionCounts[action],
          }))}
      />
      <FacetFilter
        label="Resource"
        selected={filters.resources}
        onChange={(values) => setParam("resource", values)}
        options={Object.keys(resourceCounts).map((type) => ({
          value: type,
          label: RESOURCE_LABELS[type] ?? type,
          count: resourceCounts[type],
        }))}
      />
      <ResetFiltersButton isVisible={hasFilters} onClick={clear} />
      <ToolbarSearch
        label="Search audit log"
        placeholder="Resource, IP or request ID"
        value={filters.query}
        onChange={(value) => setParam("q", value)}
        className="ml-auto max-sm:w-full"
      />
      <Button icon={<LuDownload />} disabled={visible.length === 0} onClick={exportCsv} className="max-sm:w-full">
        Export CSV
      </Button>
    </div>
  );
}
