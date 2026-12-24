import { SkeletonBlock } from "@/components/ui/SkeletonBlock";

const ROWS = [0, 1, 2];

export function StatusPagesSkeleton() {
  return (
    <div aria-busy>
      <div className="h-10 border-b border-line bg-panel max-md:hidden" />
      {ROWS.map((row) => (
        <div
          key={row}
          className="flex h-37 flex-col justify-center gap-3 border-b border-line px-4 last:border-b-0 md:h-18 md:flex-row md:items-center md:justify-start md:gap-8"
        >
          <SkeletonBlock isInset className="h-8 w-52 shrink-0" />
          <SkeletonBlock isInset className="h-7 md:flex-1" />
          <SkeletonBlock isInset className="h-4 w-24 shrink-0" />
        </div>
      ))}
    </div>
  );
}
