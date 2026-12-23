import { useEffect, useState } from "react";

export function useStepLoop(durationsMs: number[], isRunning: boolean) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setTimeout(() => setStep((step + 1) % durationsMs.length), durationsMs[step]);
    return () => clearTimeout(timer);
  }, [durationsMs, isRunning, step]);

  return step;
}
