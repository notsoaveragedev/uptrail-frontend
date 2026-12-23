import { useQuery } from "@tanstack/react-query";
import { Suspense, useState } from "react";
import { LuBellOff } from "react-icons/lu";
import { useParams } from "react-router";
import { alertChannelsQuery, alertEventsQuery, alertRulesQuery } from "@/api/alerts";
import { monitorsQuery } from "@/api/monitors";
import { AlertTimeline } from "@/components/alerts/AlertTimeline";
import { HistoryList } from "@/components/alerts/HistoryList";
import { HistoryTable } from "@/components/alerts/HistoryTable";
import { HistoryToolbar } from "@/components/alerts/HistoryToolbar";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import { useAlertHistoryFilters } from "@/hooks/useAlertHistoryFilters";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useNow } from "@/hooks/useNow";
import { filterEvents, HISTORY_RANGE_TEXT } from "@/lib/alertLists";
import { lazyComponent } from "@/lib/lazyPage";

const AlertEventDrawer = lazyComponent(() => import("@/components/alerts/AlertEventDrawer"), "AlertEventDrawer");

type DrawerState = { eventId: string; isOpen: boolean };

export function AlertHistoryPage() {
  const { orgSlug = "" } = useParams();
  const now = useNow(60_000);
  const { data: events = [], isPending } = useQuery(alertEventsQuery(orgSlug));
  const { data: rules = [] } = useQuery(alertRulesQuery(orgSlug));
  const { data: channels = [] } = useQuery(alertChannelsQuery(orgSlug));
  const { data: monitors = [] } = useQuery(monitorsQuery(orgSlug));
  const { filters, hasFilters, clear } = useAlertHistoryFilters();
  const isPhone = useMediaQuery("(max-width: 767px)");
  const [drawer, setDrawer] = useState<DrawerState | null>(null);

  const visible = filterEvents(events, filters, now);
  const openEvent = events.find((event) => event.id === drawer?.eventId);

  const openDrawer = (eventId: string) => setDrawer({ eventId, isOpen: true });
  const filterKey = `${filters.ruleId}-${filters.status}-${filters.range}`;

  return (
    <>
      <title>Alert history · Uptrail</title>
      <div className="pb-10">
        <div className="overflow-hidden rounded-lg border border-line bg-card">
          <HistoryToolbar rules={rules} events={visible} />
          <SectionErrorBoundary>
            {isPending ? (
              <HistorySkeleton />
            ) : (
              <>
                <AlertTimeline events={visible} rules={rules} range={filters.range} now={now} onOpen={openDrawer} />
                {visible.length === 0 ? (
                  <EmptyState
                    icon={<LuBellOff />}
                    title={hasFilters ? "No alerts match these filters" : "All clear"}
                    description={hasFilters ? undefined : `Nothing fired in ${HISTORY_RANGE_TEXT[filters.range]}.`}
                    onClear={hasFilters ? clear : undefined}
                  />
                ) : isPhone ? (
                  <HistoryList key={filterKey} events={visible} rules={rules} monitors={monitors} onOpen={openDrawer} />
                ) : (
                  <HistoryTable
                    key={filterKey}
                    events={visible}
                    rules={rules}
                    channels={channels}
                    monitors={monitors}
                    onOpen={openDrawer}
                  />
                )}
              </>
            )}
          </SectionErrorBoundary>
        </div>
      </div>
      <Suspense fallback={null}>
        {drawer && (
          <AlertEventDrawer
            open={drawer.isOpen}
            event={openEvent}
            rule={rules.find((rule) => rule.id === openEvent?.ruleId)}
            monitor={monitors.find((monitor) => monitor.id === openEvent?.monitorId)}
            channels={channels}
            onClose={() => setDrawer({ ...drawer, isOpen: false })}
          />
        )}
      </Suspense>
    </>
  );
}

function HistorySkeleton() {
  return (
    <div aria-busy aria-label="Loading alert history" className="flex flex-col gap-4 p-4">
      <SkeletonBlock isInset className="h-36" />
      {Array.from({ length: 6 }, (_, index) => (
        <SkeletonBlock key={index} isInset className="h-9" />
      ))}
    </div>
  );
}
