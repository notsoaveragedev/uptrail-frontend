import { describe, expect, it } from "vitest";
import { INITIAL_OUTAGE, outagePhase, outageReducer, RULE_SECONDS, type OutageAction } from "./outage";

function run(...actions: OutageAction[]) {
  return actions.reduce(outageReducer, INITIAL_OUTAGE);
}

function ticks(count: number): OutageAction[] {
  return Array.from({ length: count }, () => ({ type: "tick" }));
}

describe("outageReducer", () => {
  it("does nothing while every region is healthy", () => {
    expect(run(...ticks(5))).toBe(INITIAL_OUTAGE);
  });

  it("never opens an incident for one failing region", () => {
    const state = run({ type: "break", regions: ["BOM"] }, ...ticks(RULE_SECONDS * 3));
    expect(outagePhase(state)).toBe("single");
    expect(state.incidentAt).toBeNull();
  });

  it("waits for the rule before opening an incident", () => {
    const breakTwo: OutageAction = { type: "break", regions: ["BOM", "FRA"] };
    expect(outagePhase(run(breakTwo, ...ticks(RULE_SECONDS - 1)))).toBe("confirming");
    expect(outagePhase(run(breakTwo, ...ticks(RULE_SECONDS)))).toBe("open");
  });

  it("starts the rule when the second region fails, not the first", () => {
    const state = run(
      { type: "break", regions: ["BOM"] },
      ...ticks(20),
      { type: "break", regions: ["FRA"] },
      ...ticks(RULE_SECONDS - 1),
    );
    expect(outagePhase(state)).toBe("confirming");
  });

  it("pages nobody when a region recovers in time", () => {
    const state = run(
      { type: "break", regions: ["BOM", "FRA"] },
      ...ticks(10),
      { type: "fix", regions: ["FRA"] },
      ...ticks(RULE_SECONDS),
    );
    expect(outagePhase(state)).toBe("single");
    expect(state.incidentAt).toBeNull();
  });

  it("resolves the incident once quorum is lost", () => {
    const state = run({ type: "break", regions: ["BOM", "FRA", "IAD"] }, ...ticks(RULE_SECONDS), {
      type: "fix",
      regions: ["BOM", "FRA", "IAD"],
    });
    expect(outagePhase(state)).toBe("healthy");
    expect(state.incidentAt).toBeNull();
  });
});
