import { useReducer } from "react";
import { INITIAL_OUTAGE, outagePhase, outageReducer } from "@/lib/outage";
import type { RegionCode } from "@/types/monitor";
import { useInterval } from "./useInterval";

const SIMULATED_SECOND_MS = 200;

export function useOutage(isRunning: boolean) {
  const [state, dispatch] = useReducer(outageReducer, INITIAL_OUTAGE);
  const isActive = isRunning && state.failing.length > 0;

  useInterval(() => dispatch({ type: "tick" }), isActive ? SIMULATED_SECOND_MS : null);

  return {
    state,
    phase: outagePhase(state),
    breakRegions: (regions: RegionCode[]) => dispatch({ type: "break", regions }),
    fixRegions: (regions: RegionCode[]) => dispatch({ type: "fix", regions }),
  };
}
