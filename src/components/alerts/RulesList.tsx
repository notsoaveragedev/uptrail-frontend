import { useNow } from "@/hooks/useNow";
import { firingCounts, lastDays, openEventFor } from "@/lib/alertStats";
import type { AlertChannel, AlertEvent, AlertRule } from "@/types/alerts";
import { FiringStrip } from "./FiringStrip";
import { RuleActivity } from "./RuleActivity";
import { RuleEnabledSwitch } from "./RuleEnabledSwitch";
import { RuleRoute } from "./RuleRoute";
import { RuleStateLabel } from "./RuleStateLabel";
import { RuleTitle } from "./RuleTitle";

type RulesListProps = {
  rules: AlertRule[];
  events: AlertEvent[];
  channels: AlertChannel[];
};

export function RulesList({ rules, events, channels }: RulesListProps) {
  const days = lastDays(useNow(60_000));

  return (
    <ul className="divide-y divide-line">
      {rules.map((rule) => (
        <li key={rule.id} className={`flex flex-col gap-2.5 p-4 ${rule.enabled ? "" : "opacity-70"}`}>
          <div className="flex items-center justify-between gap-3">
            <RuleStateLabel state={rule.state} />
            <RuleEnabledSwitch rule={rule} />
          </div>
          <RuleTitle rule={rule} />
          <FiringStrip
            days={days}
            counts={firingCounts(
              events.filter((event) => event.ruleId === rule.id),
              days,
            )}
            severity={rule.severity}
          />
          <RuleRoute rule={rule} channels={channels} />
          <RuleActivity rule={rule} openEvent={openEventFor(events, rule.id)} channels={channels} />
        </li>
      ))}
    </ul>
  );
}
