import { Button, Tooltip } from "antd";
import { LuArrowRight, LuChevronDown, LuChevronUp, LuX } from "react-icons/lu";
import { Link } from "react-router";
import { StatusBadge } from "@/components/monitors/StatusBadge";
import { KbdButton } from "@/components/ui/KbdButton";
import { formatBytes, formatLogTime, latencyText } from "@/lib/format";
import { paths } from "@/lib/paths";
import type { CheckResultDetail } from "@/types/logs";

type DetailHeaderProps = {
  detail: CheckResultDetail | undefined;
  orgSlug: string;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
};

function detailFacts(detail: CheckResultDetail) {
  return [
    { label: "Response", value: latencyText(detail.latencyMs) },
    { label: "Code", value: detail.statusCode ?? "None" },
    { label: "Region", value: detail.region },
    { label: "Size", value: detail.sizeBytes === null ? "—" : formatBytes(detail.sizeBytes) },
  ];
}

export function DetailHeader({ detail, orgSlug, onClose, onPrev, onNext }: DetailHeaderProps) {
  return (
    <header className="border-b border-line">
      <div className="flex items-center gap-3 px-5 pt-4">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {detail && <StatusBadge status={detail.status} />}
          <h2 id="log-detail-title" className="truncate text-md font-medium">
            {detail?.monitorName ?? "Check result"}
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <KbdButton label="Previous check" hint="↑" icon={<LuChevronUp />} onClick={onPrev} />
          <KbdButton label="Next check" hint="↓" icon={<LuChevronDown />} onClick={onNext} />
          <Tooltip
            title={
              <span className="flex items-center gap-2">
                Close <kbd className="kbd">Esc</kbd>
              </span>
            }
          >
            <Button type="text" size="small" aria-label="Close details" icon={<LuX />} onClick={onClose} />
          </Tooltip>
        </div>
      </div>
      {detail && (
        <div className="flex items-center justify-between gap-3 px-5 pt-1 pb-3">
          <p className="truncate font-mono text-xs text-muted">
            {detail.method} at {formatLogTime(detail.ts)}
          </p>
          <Link to={paths.monitor(orgSlug, detail.monitorId)} className="flex shrink-0 items-center gap-1 text-xs">
            View monitor <LuArrowRight className="size-3" />
          </Link>
        </div>
      )}
      {detail && (
        <dl className="grid grid-cols-4 divide-x divide-line border-t border-line">
          {detailFacts(detail).map(({ label, value }) => (
            <div key={label} className="flex flex-col gap-1 px-5 py-3">
              <dt className="text-xs font-medium text-muted">{label}</dt>
              <dd className="text-md font-medium tracking-tight">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  );
}
