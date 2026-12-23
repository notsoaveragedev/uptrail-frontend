import { Tag } from "antd";
import type { ReactNode } from "react";
import { LuLock } from "react-icons/lu";
import { Link, useParams } from "react-router";
import { Card } from "@/components/ui/Card";
import { formatInterval, regionCity } from "@/lib/monitors";
import { paths } from "@/lib/paths";
import type { MonitorConfig } from "@/types/monitorDetail";

const MASK = "••••••••••••";

export function SettingsTab({ monitorId, config }: { monitorId: string; config: MonitorConfig }) {
  const { orgSlug = "" } = useParams();

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Card title="Request" extra={<Link to={paths.monitorEdit(orgSlug, monitorId)}>Edit monitor</Link>}>
        <dl className="border-t border-line">
          <Row label="URL">
            <span className="font-mono text-xs break-all">{config.url}</span>
          </Row>
          <Row label="Method">
            <span className="font-mono text-xs">{config.method}</span>
          </Row>
          <Row label="Headers">
            <ul className="flex flex-col gap-1 font-mono text-xs">
              {config.headers.map((header) => (
                <li key={header.name} className="flex flex-wrap items-center gap-2">
                  <span className="text-muted">{header.name}:</span>
                  <span className={header.isSecret ? "text-subtle" : "text-ink"}>
                    {header.isSecret ? MASK : header.value}
                  </span>
                  {header.isSecret && (
                    <span className="flex items-center gap-1 text-xs font-medium text-subtle">
                      <LuLock aria-hidden className="size-3" />
                      secret
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </Row>
          {config.body && (
            <Row label="Body">
              <pre className="m-0 rounded-md border border-line bg-panel px-2.5 py-2 font-mono text-xs whitespace-pre-wrap">
                {config.body}
              </pre>
            </Row>
          )}
          <Row label="Expected status">
            <span className="font-mono text-xs">{config.expectedStatus}</span>
          </Row>
          <Row label="Assertions">
            <ul className="flex flex-col gap-1.5">
              {config.assertions.map((assertion) => (
                <li key={assertion}>
                  <code className="rounded-sm border border-line bg-panel px-1.5 py-0.5 font-mono text-xs">
                    {assertion}
                  </code>
                </li>
              ))}
            </ul>
          </Row>
        </dl>
      </Card>

      <Card title="Schedule & alerts">
        <dl className="border-t border-line">
          <Row label="Interval">
            <span className="font-mono text-xs">every {formatInterval(config.intervalSec)}</span>
          </Row>
          <Row label="Timeout">
            <span className="font-mono text-xs">{config.timeoutMs.toLocaleString()} ms</span>
          </Row>
          <Row label="Regions">
            <ul className="flex flex-col gap-1">
              {config.regions.map((code) => (
                <li key={code}>
                  <span className="font-mono text-xs">{code}</span>{" "}
                  <span className="text-muted">{regionCity(code)}</span>
                </li>
              ))}
            </ul>
          </Row>
          <Row label="Follow redirects">{config.followRedirects ? "Yes" : "No"}</Row>
          <Row label="SSL expiry alert">
            <span className="font-mono text-xs">{config.sslExpiryDays} days before</span>
          </Row>
          <Row label="Tags">
            <span className="flex flex-wrap gap-1.5">
              {config.tags.map((tag) => (
                <Tag key={tag} className="m-0 font-mono text-xs">
                  {tag}
                </Tag>
              ))}
            </span>
          </Row>
        </dl>
      </Card>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 border-b border-line px-4 py-3 last:border-b-0 sm:grid-cols-[9rem_minmax(0,1fr)]">
      <dt className="text-muted">{label}</dt>
      <dd className="m-0">{children}</dd>
    </div>
  );
}
