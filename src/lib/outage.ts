import type { RegionCode } from "@/types/monitor";

export const REGIONS: { code: RegionCode; city: string }[] = [
  { code: "BOM", city: "Mumbai" },
  { code: "FRA", city: "Frankfurt" },
  { code: "IAD", city: "Virginia" },
];

export const QUORUM = 2;
export const RULE_SECONDS = 30;

export type OutagePhase = "healthy" | "single" | "confirming" | "open";

export type OutageState = {
  clock: number;
  failing: RegionCode[];
  quorumAt: number | null;
  incidentAt: number | null;
};

export type OutageAction = { type: "tick" } | { type: "break" | "fix"; regions: RegionCode[] };

export const INITIAL_OUTAGE: OutageState = {
  clock: 0,
  failing: [],
  quorumAt: null,
  incidentAt: null,
};

export function outagePhase({ failing, incidentAt }: OutageState): OutagePhase {
  if (incidentAt !== null) return "open";
  if (failing.length >= QUORUM) return "confirming";
  return failing.length === 1 ? "single" : "healthy";
}

export function outageReducer(state: OutageState, action: OutageAction): OutageState {
  switch (action.type) {
    case "tick":
      return tick(state);
    case "break":
      return breakRegions(state, action.regions);
    case "fix":
      return fixRegions(state, action.regions);
  }
}

function tick(state: OutageState): OutageState {
  if (state.failing.length === 0) return state;
  const clock = state.clock + 1;
  const isRuleMet = state.quorumAt !== null && clock - state.quorumAt >= RULE_SECONDS;
  return { ...state, clock, incidentAt: state.incidentAt ?? (isRuleMet ? clock : null) };
}

function breakRegions(state: OutageState, regions: RegionCode[]): OutageState {
  const failing = [...new Set([...state.failing, ...regions])];
  const clock = state.failing.length === 0 ? 0 : state.clock;
  const quorumAt = failing.length >= QUORUM ? (state.quorumAt ?? clock) : null;
  return { ...state, clock, failing, quorumAt };
}

function fixRegions(state: OutageState, regions: RegionCode[]): OutageState {
  const failing = state.failing.filter((region) => !regions.includes(region));
  const hasQuorum = failing.length >= QUORUM;
  return {
    ...state,
    failing,
    quorumAt: hasQuorum ? state.quorumAt : null,
    incidentAt: hasQuorum ? state.incidentAt : null,
  };
}
