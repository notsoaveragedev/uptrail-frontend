import type { ReactNode } from "react";
import { palettes, type ThemeMode } from "@/theme/palette";
import type { ThemePreference } from "@/theme/ThemeContext";

type ThemePreviewProps = { preference: ThemePreference; label: ReactNode };

export function ThemePreview({ preference, label }: ThemePreviewProps) {
  return (
    <span className="flex w-full flex-col gap-1.5 pt-2.5 pb-1">
      <span aria-hidden className="relative h-16 overflow-hidden rounded-sm border border-line-strong">
        <MiniApp mode={preference === "dark" ? "dark" : "light"} />
        {preference === "system" && (
          <span className="absolute inset-0 [clip-path:polygon(100%_0,100%_100%,0_100%)]">
            <MiniApp mode="dark" />
          </span>
        )}
      </span>
      <span>{label}</span>
    </span>
  );
}

const ROWS = ["70%", "45%", "58%"];

function MiniApp({ mode }: { mode: ThemeMode }) {
  const { canvas, panel, line, lineStrong, ink, accent } = palettes[mode];

  return (
    <span className="absolute inset-0 flex" style={{ backgroundColor: canvas }}>
      <span className="flex w-1/4 flex-col gap-1 border-r p-1.5" style={{ backgroundColor: panel, borderColor: line }}>
        <span className="h-1 rounded-xs" style={{ backgroundColor: ink }} />
        <span className="h-0.5 rounded-xs" style={{ backgroundColor: lineStrong }} />
        <span className="h-0.5 rounded-xs" style={{ backgroundColor: lineStrong }} />
      </span>
      <span className="flex flex-1 flex-col gap-1.5 p-2">
        <span className="flex justify-between">
          <span className="h-1.5 w-1/3 rounded-xs" style={{ backgroundColor: ink }} />
          <span className="h-1.5 w-1/5 rounded-xs" style={{ backgroundColor: accent }} />
        </span>
        {ROWS.map((width) => (
          <span key={width} className="border-t pt-1" style={{ borderColor: line }}>
            <span className="block h-0.5 rounded-xs" style={{ width, backgroundColor: lineStrong }} />
          </span>
        ))}
      </span>
    </span>
  );
}
