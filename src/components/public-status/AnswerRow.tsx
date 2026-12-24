import { LuWifiOff } from "react-icons/lu";
import { useNow } from "@/hooks/useNow";
import { formatAgo } from "@/lib/format";
import { headline } from "@/lib/publicStatus";
import { OVERALL_STATUS_TONE } from "@/lib/statusTheme";
import type { StatusSnapshot } from "@/types/statusPage";
import { ToneIcon } from "./ToneIcon";

type AnswerRowProps = {
  snapshot: StatusSnapshot;
  checkedAt: number;
  isStale: boolean;
  isMobile: boolean;
};

export function AnswerRow({ snapshot, checkedAt, isStale, isMobile }: AnswerRowProps) {
  const now = Math.max(useNow(), checkedAt);

  return (
    <div className={`flex flex-col gap-2 ${isMobile ? "p-4" : "px-5 py-5"}`}>
      <div className={`flex gap-x-6 gap-y-2 ${isMobile ? "flex-col" : "min-h-10 items-center justify-between"}`}>
        <h2
          className={`flex gap-3 font-medium tracking-tight text-pretty ${isMobile ? "text-lead" : "items-center text-title"}`}
        >
          <ToneIcon
            tone={OVERALL_STATUS_TONE[snapshot.overall]}
            className={isMobile ? "mt-1 size-5" : "mt-0.75 size-6 self-start"}
          />
          {headline(snapshot)}
        </h2>
        {!isStale && (
          <span className={`shrink-0 text-xs text-muted ${isMobile ? "pl-8" : ""}`}>
            Checked {formatAgo(checkedAt, now)}
          </span>
        )}
      </div>
      {isStale && (
        <p role="status" className="flex items-center gap-2 text-degraded">
          <LuWifiOff aria-hidden className="size-4 shrink-0" />
          <span>Can't reach the status server. Showing data from {formatAgo(checkedAt, now)}.</span>
        </p>
      )}
    </div>
  );
}
