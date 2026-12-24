import { useParams } from "react-router";
import { PermissionLink } from "@/components/rbac/PermissionLink";
import { projectLabel } from "@/lib/monitors";
import { paths } from "@/lib/paths";
import type { AlertRule } from "@/types/alerts";
import { ExpressionCell } from "./ExpressionCell";
import { SeverityLabel } from "./SeverityLabel";

export function RuleTitle({ rule }: { rule: AlertRule }) {
  const { orgSlug = "" } = useParams();

  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="flex min-w-0 items-center gap-2">
        <PermissionLink
          permission="alert:manage"
          to={paths.alertRule(orgSlug, rule.id)}
          className="truncate font-medium text-ink hover:text-ink hover:underline"
        >
          {rule.name}
        </PermissionLink>
        <SeverityLabel severity={rule.severity} />
      </span>
      <span className="flex min-w-0 items-baseline gap-2 text-xs text-muted">
        <span className="shrink-0">{projectLabel(rule.project)}</span>
        <ExpressionCell expression={rule.expression} />
      </span>
    </span>
  );
}
