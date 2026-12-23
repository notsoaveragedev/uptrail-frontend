import { LuBell } from "react-icons/lu";
import { Link, useParams } from "react-router";
import { EmptyState } from "@/components/ui/EmptyState";
import { EXAMPLE_RULES } from "@/lib/alertLists";
import { paths } from "@/lib/paths";
import { ExpressionText } from "./ExpressionText";

export function RulesEmptyState() {
  const { orgSlug = "" } = useParams();

  return (
    <div className="text-left">
      <EmptyState
        icon={<LuBell />}
        title="No alert rules yet"
        description="Get paged before your users notice. Start from one of these, or write your own."
      />
      <ul aria-label="Start from an example" className="grid gap-px border-t border-line bg-line md:grid-cols-3">
        {EXAMPLE_RULES.map(({ title, expression }) => (
          <li key={expression} className="bg-card">
            <Link
              to={`${paths.alertRuleNew(orgSlug)}?expression=${encodeURIComponent(expression)}`}
              className="flex h-full flex-col gap-1.5 p-4 text-ink transition-colors hover:bg-hover hover:text-ink"
            >
              <span className="font-medium">{title}</span>
              <ExpressionText expression={expression} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
