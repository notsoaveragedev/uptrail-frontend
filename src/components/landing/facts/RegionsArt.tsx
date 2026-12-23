import { DEMO_REGIONS } from "@/lib/alertDemo";
import { Wire } from "../Wire";

const ROW_Y = [16, 48, 80];

export function RegionsArt() {
  return (
    <svg viewBox="4 0 316 96" preserveAspectRatio="xMinYMid" className="h-full w-full">
      {DEMO_REGIONS.map(({ code, ms }, index) => (
        <g key={code}>
          <Wire d={`M14 48H70V${ROW_Y[index]}H210`} tone="sky" delayMs={index * 220} />
          <circle cx={214} cy={ROW_Y[index]} r={4} fill="#fff" stroke="var(--sky)" strokeWidth={1.5} />
          <text x={230} y={ROW_Y[index] + 4} className="fill-ink font-mono text-xs">
            {code}
          </text>
          <text x={320} y={ROW_Y[index] + 4} textAnchor="end" className="fill-subtle font-mono text-xs">
            {ms} ms
          </text>
        </g>
      ))}
      <rect x={4} y={42} width={12} height={12} rx={3} fill="var(--sky)" />
    </svg>
  );
}
