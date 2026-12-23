import { SkeletonBlock } from "@/components/ui/SkeletonBlock";

export function MonitorDetailSkeleton() {
  return (
    <div aria-busy aria-label="Loading monitor" className="flex flex-col gap-4">
      <SkeletonBlock className="h-4 w-48" />
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <SkeletonBlock className="h-7 w-80 max-w-full" />
          <SkeletonBlock className="h-4 w-md max-w-full" />
        </div>
        <SkeletonBlock className="h-8 w-80 max-sm:hidden" />
      </div>
      <SkeletonBlock className="h-9 w-96 max-w-full" />
      <SkeletonBlock className="h-44" />
      <SkeletonBlock className="h-72" />
      <SkeletonBlock className="h-96" />
    </div>
  );
}
