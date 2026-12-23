import { LuBell } from "react-icons/lu";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import { alertChannelsQuery, alertEventsQuery, alertRulesQuery } from "@/api/alerts";
import { RuleBulkBar } from "@/components/alerts/RuleBulkBar";
import { RulesEmptyState } from "@/components/alerts/RulesEmptyState";
import { RulesList } from "@/components/alerts/RulesList";
import { RulesSkeleton } from "@/components/alerts/RulesSkeleton";
import { RulesTable } from "@/components/alerts/RulesTable";
import { RulesToolbar } from "@/components/alerts/RulesToolbar";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { useAlertRuleFilters } from "@/hooks/useAlertRuleFilters";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { filterRules } from "@/lib/alertLists";
import { EmptyState } from "@/components/ui/EmptyState";

export function AlertRulesPage() {
  const { orgSlug = "" } = useParams();
  const { data: rules = [], isPending } = useQuery(alertRulesQuery(orgSlug));
  const { data: channels = [] } = useQuery(alertChannelsQuery(orgSlug));
  const { data: events = [] } = useQuery(alertEventsQuery(orgSlug));
  const isPhone = useMediaQuery("(max-width: 767px)");
  const { filters, hasFilters, clear } = useAlertRuleFilters();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const visible = filterRules(rules, filters);
  const selected = rules.filter((rule) => selectedIds.includes(rule.id));

  const emptyState = hasFilters ? (
    <EmptyState icon={<LuBell />} title="No rules match these filters" onClear={clear} />
  ) : (
    <RulesEmptyState />
  );

  return (
    <>
      <title>Alert rules · Uptrail</title>
      <div className="pb-24">
        <div className="overflow-hidden rounded-lg border border-line bg-card">
          <RulesToolbar rules={rules} />
          <SectionErrorBoundary>
            {isPending ? (
              <RulesSkeleton />
            ) : visible.length === 0 ? (
              emptyState
            ) : isPhone ? (
              <RulesList rules={visible} events={events} channels={channels} />
            ) : (
              <RulesTable
                rules={visible}
                events={events}
                channels={channels}
                selectedIds={selected.map((rule) => rule.id)}
                onSelect={setSelectedIds}
              />
            )}
          </SectionErrorBoundary>
        </div>
      </div>
      <RuleBulkBar selected={selected} onClear={() => setSelectedIds([])} />
    </>
  );
}
