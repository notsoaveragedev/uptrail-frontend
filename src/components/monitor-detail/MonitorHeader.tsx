import { Breadcrumb, Tag } from "antd";
import { LuExternalLink } from "react-icons/lu";
import { Link, useParams } from "react-router";
import { StatusBadge } from "@/components/monitors/StatusBadge";
import { MetaList } from "@/components/ui/MetaList";
import { useNow } from "@/hooks/useNow";
import { formatElapsed } from "@/lib/format";
import { displayUrl, formatInterval, MONITOR_TYPE_LABELS, projectLabel } from "@/lib/monitors";
import { paths } from "@/lib/paths";
import { STATUS_LABELS } from "@/lib/status";
import type { Monitor } from "@/types/monitor";
import { MonitorHeaderActions } from "./MonitorHeaderActions";

export function MonitorHeader({ monitor }: { monitor: Monitor }) {
  const { orgSlug = "" } = useParams();
  const now = useNow(30_000);
  const since = formatElapsed(now - monitor.statusSince);

  return (
    <div className="flex flex-col gap-3">
      <Breadcrumb
        className="-mb-1 text-xs"
        items={[{ title: <Link to={paths.monitors(orgSlug)}>Monitors</Link> }, { title: monitor.name }]}
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <h1 tabIndex={-1} className="display text-title outline-none">
              {monitor.name}
            </h1>
            <StatusBadge status={monitor.status} label={`${STATUS_LABELS[monitor.status]} for ${since}`} />
          </div>
          <MetaList className="text-muted">
            <a
              href={monitor.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-xs"
            >
              {displayUrl(monitor.url)}
              <LuExternalLink aria-hidden className="size-3" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            <span>
              {MONITOR_TYPE_LABELS[monitor.type]} · {monitor.method} · every {formatInterval(monitor.intervalSec)} ·{" "}
              {monitor.regions.length} regions
            </span>
            <span className="flex flex-wrap items-center gap-2">
              {projectLabel(monitor.project)}
              {monitor.tags.map((tag) => (
                <Tag key={tag} className="m-0 font-mono text-xs">
                  {tag}
                </Tag>
              ))}
            </span>
          </MetaList>
        </div>
        <MonitorHeaderActions monitor={monitor} />
      </div>
    </div>
  );
}
