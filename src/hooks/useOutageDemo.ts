import { useEffect, useEffectEvent, useState } from "react";
import type { RegionCode } from "@/types/monitor";

type DemoStep = { afterMs: number; action: "break" | "fix"; regions: RegionCode[] };

const SCRIPT: DemoStep[] = [
  { afterMs: 3000, action: "break", regions: ["BOM"] },
  { afterMs: 1800, action: "break", regions: ["FRA"] },
  { afterMs: 11000, action: "fix", regions: ["BOM", "FRA"] },
  { afterMs: 9000, action: "break", regions: ["IAD"] },
  { afterMs: 2400, action: "fix", regions: ["IAD"] },
];

export function useOutageDemo(isPlaying: boolean, onStep: (step: DemoStep) => void) {
  const [index, setIndex] = useState(0);
  const play = useEffectEvent(onStep);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      play(SCRIPT[index]);
      setIndex((index + 1) % SCRIPT.length);
    }, SCRIPT[index].afterMs);
    return () => clearTimeout(timer);
  }, [isPlaying, index]);
}
