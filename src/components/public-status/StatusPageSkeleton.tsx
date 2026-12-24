import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import { FRAME } from "./layout";
import { PublicShell } from "./PublicShell";

const ROWS = [0, 1, 2, 3];

export function StatusPageSkeleton() {
  return (
    <PublicShell>
      <span role="status" className="sr-only">
        Loading status
      </span>
      <div className="flex h-12 items-center justify-between gap-4">
        <SkeletonBlock isInset className="h-8 w-48" />
        <SkeletonBlock isInset className="size-8 md:w-44" />
      </div>
      <div className={FRAME}>
        <div className="flex h-20 items-center px-5">
          <SkeletonBlock isInset className="h-7 w-4/5 max-w-120" />
        </div>
        {ROWS.map((row) => (
          <div
            key={row}
            className="flex h-24 flex-col justify-center gap-3 border-t border-line px-5 md:h-13 md:flex-row md:items-center md:justify-start"
          >
            <SkeletonBlock isInset className="h-4 w-36 shrink-0 md:mr-15" />
            <SkeletonBlock isInset className="h-7 md:flex-1" />
          </div>
        ))}
      </div>
    </PublicShell>
  );
}
