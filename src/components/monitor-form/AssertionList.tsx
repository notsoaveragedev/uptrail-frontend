import { LuCircleCheck, LuCircleX } from "react-icons/lu";
import type { Assertion } from "@/lib/checkAssertions";

export function AssertionList({ assertions }: { assertions: Assertion[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {assertions.map(({ label, actual, isOk }) => (
        <li key={label} className="flex items-start gap-2 text-xs">
          {isOk ? (
            <LuCircleCheck aria-label="Passed" className="mt-px size-3.5 shrink-0 text-up" />
          ) : (
            <LuCircleX aria-label="Failed" className="mt-px size-3.5 shrink-0 text-down" />
          )}
          <span className="min-w-0 flex-1 break-words text-ink">{label}</span>
          <span className={`max-w-1/2 truncate font-mono ${isOk ? "text-muted" : "text-down"}`}>{actual}</span>
        </li>
      ))}
    </ul>
  );
}
