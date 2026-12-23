import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useParams } from "react-router";
import { monitorsQuery } from "@/api/monitors";
import { useInterval } from "@/hooks/useInterval";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { checksBetween, countByRegion, STREAM_WINDOW_MS } from "@/lib/checkStream";
import { REGIONS } from "@/lib/monitors";
import type { Monitor, RegionCode } from "@/types/monitor";
import { StreamLane } from "./StreamLane";

const COUNT_REFRESH_MS = 1000;
const NO_MONITORS: Monitor[] = [];

function onlyRegion(monitors: Monitor[], code: RegionCode) {
  return monitors
    .map((monitor) => ({ ...monitor, regions: monitor.regions.filter((region) => region.code === code) }))
    .filter((monitor) => monitor.regions.length > 0);
}

export function CheckStream({ isPaused }: { isPaused: boolean }) {
  const { orgSlug = "" } = useParams();
  const { data: monitors = NO_MONITORS } = useQuery(monitorsQuery(orgSlug));
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [now, setNow] = useState(Date.now);
  useInterval(() => setNow(Date.now()), isPaused ? null : COUNT_REFRESH_MS);

  const lanes = useMemo(
    () =>
      REGIONS.map((region) => ({ ...region, monitors: onlyRegion(monitors, region.code) })).filter(
        (lane) => lane.monitors.length > 0,
      ),
    [monitors],
  );

  return (
    <section aria-label="Checks in the last minute" className="border-t border-line">
      <ul className="divide-y divide-line">
        {lanes.map((lane) => {
          const { total, failed } = countByRegion(checksBetween(lane.monitors, now - STREAM_WINDOW_MS, now), lane.code);
          return (
            <li key={lane.code} className="grid h-14 grid-cols-[7rem_1fr] sm:grid-cols-[14rem_1fr]">
              <div className="flex flex-col justify-center gap-0.5 border-r border-line px-4 sm:px-5">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-medium">{lane.city}</span>
                  <span className="hidden font-mono text-xs text-subtle sm:inline">{lane.code}</span>
                </span>
                <span className="text-xs text-muted">
                  <span className={failed > 0 ? "max-sm:hidden" : ""}>{total} checks</span>
                  {failed > 0 && (
                    <>
                      <span className="max-sm:hidden">, </span>
                      <span className="text-down">{failed} failed</span>
                    </>
                  )}
                </span>
              </div>
              <div className="stream-grid grid">
                <StreamLane
                  monitors={lane.monitors}
                  isMoving={!isPaused && !prefersReducedMotion}
                  isPaused={isPaused}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <div className="grid grid-cols-[7rem_1fr] border-t border-line text-xs text-subtle sm:grid-cols-[14rem_1fr]">
        <span className="border-r border-line px-4 py-2 sm:px-5">Live checks</span>
        <span className="flex justify-between px-3 py-2">
          <span>60s ago</span>
          <span className="hidden sm:inline">Taller is slower</span>
          <span>{isPaused ? "Paused" : "Now"}</span>
        </span>
      </div>
    </section>
  );
}
