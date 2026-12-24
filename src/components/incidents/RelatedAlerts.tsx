import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { alertEventsQuery, alertRulesQuery } from "@/api/alerts";
import { EventStatus } from "@/components/alerts/EventStatus";
import { ExpressionText } from "@/components/alerts/ExpressionText";
import { formatTime } from "@/lib/format";
import { paths } from "@/lib/paths";
import type { Incident } from "@/types/incident";

export function RelatedAlerts({ incident }: { incident: Incident }) {
  const { orgSlug = "" } = useParams();
  const { data: events, isPending } = useQuery(alertEventsQuery(orgSlug));
  const { data: rules = [] } = useQuery(alertRulesQuery(orgSlug));
  const related = (events ?? []).filter(
    (event) => event.incidentId === incident.id || incident.alertEventIds.includes(event.id),
  );

  return (
    <aside aria-label="Related alerts" className="bg-card">
      <h2 className="border-b border-line px-4 py-3 font-medium text-ink">Related alerts</h2>
      {related.length === 0 ? (
        <p className="px-4 py-3 text-muted">
          {isPending ? "Loading alerts" : "No alerts from the last 30 days are linked to this incident."}
        </p>
      ) : (
        <ul className="divide-y divide-line border-b border-line">
          {related.map((event) => {
            const rule = rules.find((item) => item.id === event.ruleId);
            return (
              <li key={event.id}>
                <Link
                  to={paths.alertHistory(orgSlug, { rule: event.ruleId, range: "30d" })}
                  className="flex flex-col gap-1 px-4 py-3 text-ink hover:bg-hover hover:text-ink"
                >
                  <span className="truncate font-medium">{rule?.name ?? "Deleted rule"}</span>
                  {rule && <ExpressionText expression={rule.expression} className="text-muted" />}
                  <span className="flex items-center justify-between gap-3 text-xs text-muted">
                    <EventStatus event={event} />
                    fired {formatTime(event.firedAt)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
