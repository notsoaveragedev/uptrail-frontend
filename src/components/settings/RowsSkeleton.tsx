import { SkeletonBlock } from "@/components/ui/SkeletonBlock";

export function RowsSkeleton({ rows = 8, rowClassName = "h-13" }: { rows?: number; rowClassName?: string }) {
  return (
    <div aria-busy aria-label="Loading" className="divide-y divide-line">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className={`flex items-center gap-8 px-4 ${rowClassName}`}>
          <SkeletonBlock isInset className="h-4 w-44" />
          <SkeletonBlock isInset className="h-4 flex-1 max-md:hidden" />
          <SkeletonBlock isInset className="ml-auto h-4 w-24" />
        </div>
      ))}
    </div>
  );
}
