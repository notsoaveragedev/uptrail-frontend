import { SkeletonBlock } from "@/components/ui/SkeletonBlock";

export function OverviewSkeleton() {
  return (
    <div aria-busy aria-label="Loading overview" className="flex flex-col gap-6">
      <SkeletonBlock className="h-12 w-96" />
      <SkeletonBlock className="h-88" />
      <SkeletonBlock className="h-44" />
      <SkeletonBlock className="h-96" />
    </div>
  );
}
