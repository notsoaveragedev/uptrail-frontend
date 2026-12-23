import { expect, it } from "vitest";
import { ALERT_STEP_MS, DEMO_REGIONS, INCIDENT_STEP, isRegionDown, RESOLVED_STEP, visibleLog } from "./alertDemo";

it("has two failing regions when the incident opens and none once it resolves", () => {
  const downAt = (step: number) => DEMO_REGIONS.filter((region) => isRegionDown(region, step)).length;
  expect(downAt(INCIDENT_STEP)).toBe(2);
  expect(downAt(RESOLVED_STEP)).toBe(0);
});

it("shows the log in time order and never more rows than fit", () => {
  ALERT_STEP_MS.forEach((_, step) => {
    const times = visibleLog(step).map((event) => event.time);
    expect(times).toEqual([...times].sort());
    expect(times.length).toBeLessThanOrEqual(6);
  });
});
