import { useState, type ReactNode } from "react";
import { LuChevronsLeftRight } from "react-icons/lu";
import { clampSplit } from "@/lib/statusCompare";

type CompareSliderProps = { label: string; left: ReactNode; right: ReactNode };

export function CompareSlider({ label, left, right }: CompareSliderProps) {
  const [value, setValue] = useState(46);
  const split = clampSplit(value);

  return (
    <div className="relative h-164 overflow-hidden">
      <div inert className="absolute inset-y-0 left-0 overflow-hidden bg-canvas" style={{ width: `${split}%` }}>
        <div className="w-full min-w-150">{left}</div>
      </div>
      <div inert className="absolute inset-y-0 right-0 overflow-hidden" style={{ width: `${100 - split}%` }}>
        <div className="float-right h-full w-full min-w-172">{right}</div>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        aria-label={label}
        aria-valuetext={`${split}% team view, ${100 - split}% customer view`}
        onChange={(event) => setValue(Number(event.target.value))}
        className="peer absolute inset-0 z-10 m-0 size-full cursor-ew-resize appearance-none opacity-0"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-accent peer-focus-visible:*:outline-3"
        style={{ left: `${split}%` }}
      >
        <span className="absolute top-1/2 left-1/2 grid size-12 -translate-1/2 place-items-center rounded-full bg-accent text-white shadow-overlay outline-offset-4 outline-accent">
          <LuChevronsLeftRight className="size-5" />
        </span>
      </div>
    </div>
  );
}
