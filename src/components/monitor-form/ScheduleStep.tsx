import { Checkbox, Segmented } from "antd";
import { useId } from "react";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { FieldShell } from "@/components/ui/FieldShell";
import { toggleItem } from "@/lib/list";
import { INTERVALS, monthlyChecks, type MonitorFieldProps } from "@/lib/monitorForm";
import { usePlan } from "@/hooks/usePlan";
import { useProjectOptions } from "@/hooks/useProject";
import { formatInterval, REGIONS, TAGS } from "@/lib/monitors";
import type { RegionCode } from "@/types/monitor";
import { plural } from "@/lib/format";

const HOUR_SEC = 3600;

const REGION_GRID = "grid grid-cols-[5rem_minmax(0,1fr)] sm:grid-cols-[13rem_minmax(0,1fr)] items-center gap-4 px-4";

export function ScheduleStep({ values, errors, onChange }: MonitorFieldProps) {
  const projectOptions = useProjectOptions();
  const { limits } = usePlan();
  const minIntervalSec = limits?.minIntervalSec ?? INTERVALS[0];
  const intervals = [...new Set([...INTERVALS, values.intervalSec])].sort((a, b) => a - b);
  const intervalLabelId = useId();
  const regionsLabelId = useId();
  const regionsMessageId = useId();

  function toggleRegion(code: RegionCode) {
    const regions = toggleItem(values.regions, code);
    onChange({ regions: REGIONS.map((region) => region.code).filter((region) => regions.includes(region)) });
  }

  return (
    <div className="flex flex-col gap-6">
      <FieldShell
        label="Check interval"
        labelId={intervalLabelId}
        hint={
          <>
            About <span className="font-mono text-ink">{monthlyChecks(values).toLocaleString()}</span> checks a month
            across {plural(values.regions.length, "region")}.
            {minIntervalSec > INTERVALS[0] && ` ${formatInterval(INTERVALS[0])} checks need Pro.`}
          </>
        }
      >
        <Segmented
          aria-labelledby={intervalLabelId}
          size="large"
          value={values.intervalSec}
          onChange={(intervalSec) => onChange({ intervalSec })}
          options={intervals.map((seconds) => ({
            value: seconds,
            label: formatInterval(seconds),
            disabled: seconds < minIntervalSec,
          }))}
          className="max-w-full self-start overflow-x-auto font-mono"
        />
      </FieldShell>

      <FieldShell label="Regions" labelId={regionsLabelId} error={errors.regions} messageId={regionsMessageId}>
        <div
          role="group"
          aria-labelledby={regionsLabelId}
          aria-describedby={errors.regions ? regionsMessageId : undefined}
          className="divide-y divide-line overflow-hidden rounded-lg border border-line"
        >
          <div aria-hidden className={`${REGION_GRID} bg-panel py-2 text-xs text-muted`}>
            <span>Region</span>
            <span className="flex justify-between">
              <span>Checks in the next hour</span>
              <span>1h</span>
            </span>
          </div>
          {REGIONS.map((region) => {
            const isChecked = values.regions.includes(region.code);
            return (
              <label key={region.code} className={`${REGION_GRID} cursor-pointer py-2.5 hover:bg-hover/50`}>
                <span className="flex min-w-0 items-center gap-3">
                  <Checkbox checked={isChecked} onChange={() => toggleRegion(region.code)} />
                  <span className="font-mono text-xs text-ink">{region.code}</span>
                  <span className="truncate text-muted max-sm:hidden">{region.city}</span>
                </span>
                <span aria-hidden className="flex h-4 items-end border-b border-line">
                  {isChecked && <HourMarks key={values.intervalSec} intervalSec={values.intervalSec} />}
                </span>
              </label>
            );
          })}
        </div>
      </FieldShell>

      <div className="grid items-start gap-4 sm:grid-cols-2">
        <CustomSelect
          label="Project"
          value={values.project}
          onChange={(project) => onChange({ project })}
          options={projectOptions}
          error={errors.project}
        />
        <CustomSelect
          label="Tags"
          mode="tags"
          value={values.tags}
          onChange={(tags) => onChange({ tags })}
          options={TAGS.map((tag) => ({ value: tag, label: tag }))}
          placeholder="Add tags"
          maxTagCount="responsive"
          tokenSeparators={[","]}
        />
      </div>
    </div>
  );
}

function HourMarks({ intervalSec }: { intervalSec: number }) {
  const gap = `${(intervalSec / HOUR_SEC) * 100}%`;
  return (
    <span
      className="phase-bar h-full w-full"
      style={{ backgroundImage: `repeating-linear-gradient(to right, var(--ink) 0 1px, transparent 1px ${gap})` }}
    />
  );
}
