import { useEffect, useState } from "react";

export function useCountUp(limit: number, paceMs: number, runKey: string) {
  const [run, setRun] = useState({ key: runKey, count: 0 });
  const count = run.key === runKey ? run.count : 0;

  useEffect(() => {
    if (count >= limit) return;
    const timer = setTimeout(() => setRun({ key: runKey, count: count + 1 }), paceMs);
    return () => clearTimeout(timer);
  }, [count, limit, paceMs, runKey]);

  return count;
}
