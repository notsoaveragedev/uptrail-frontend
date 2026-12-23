import { LuArrowRight, LuCircleCheck } from "react-icons/lu";
import { Link, useParams } from "react-router";
import { StatusIcon } from "@/components/monitors/StatusIcon";
import { Card } from "@/components/ui/Card";
import { paths } from "@/lib/paths";
import { TONE_BADGE } from "@/lib/status";
import type { AttentionItem } from "@/types/overview";

type NeedsAttentionProps = {
  items: AttentionItem[];
  healthyCount: number;
};

export function NeedsAttention({ items, healthyCount }: NeedsAttentionProps) {
  return (
    <Card
      title="Needs attention"
      meta={items.length}
      extra={
        <span className="flex items-center gap-1.5 text-muted">
          <LuCircleCheck aria-hidden className="size-4 text-up" />
          {healthyCount} monitors healthy
        </span>
      }
    >
      <ul className="grid divide-line border-t border-line max-lg:divide-y lg:auto-cols-fr lg:grid-flow-col lg:divide-x">
        {items.map((item) => (
          <AttentionCell key={item.id} item={item} />
        ))}
      </ul>
    </Card>
  );
}

function AttentionCell({ item }: { item: AttentionItem }) {
  const { orgSlug = "" } = useParams();
  const status = item.severity === "down" ? "down" : "degraded";

  return (
    <li>
      <Link
        to={paths.section(orgSlug, item.action.to)}
        className="group flex h-full flex-col px-5 py-4 text-ink transition-colors hover:bg-panel hover:text-ink"
      >
        <span className="flex items-center gap-2">
          <StatusIcon status={status} />
          <span className="font-medium">{item.monitorName}</span>
          <span className={`pill ${TONE_BADGE[status]}`}>{item.tag}</span>
          <span className="ml-auto font-mono text-xs text-subtle">{item.age}</span>
        </span>
        <span className="mt-2 mb-3 text-pretty text-muted">{item.diagnosis}</span>
        <span className="mt-auto flex items-center gap-1 font-medium text-accent">
          {item.action.label}
          <LuArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>
    </li>
  );
}
