import { createContext, useContext, useLayoutEffect } from "react";
import type { AuthTrace } from "@/lib/authTrace";

type AuthTraceActions = {
  report: (trace: AuthTrace) => void;
  setValue: (name: string, value: string) => void;
};

export const AuthTraceContext = createContext<AuthTraceActions>({ report: () => {}, setValue: () => {} });

export function useAuthTraceActions() {
  return useContext(AuthTraceContext);
}

export function useReportTrace(trace: AuthTrace) {
  const { report } = useAuthTraceActions();
  const { flow, phase } = trace;
  const status = trace.phase === "failed" ? trace.status : null;

  useLayoutEffect(() => {
    report(phase === "failed" ? { flow, phase, status: status ?? "" } : { flow, phase });
  }, [report, flow, phase, status]);
}
