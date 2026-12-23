import { SkeletonBlock } from "@/components/ui/SkeletonBlock";

export function RuleEditorSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-6">
      <title>Alert rule · Uptrail</title>
      <div className="flex flex-col gap-3">
        <SkeletonBlock isInset className="h-4 w-48" />
        <SkeletonBlock isInset className="h-7 w-72" />
        <SkeletonBlock isInset className="h-4 w-80" />
      </div>
      <div className="overflow-hidden rounded-lg border border-line bg-card">
        <div className="flex flex-col gap-3 border-b border-line p-5">
          <SkeletonBlock isInset className="h-5 w-3/4" />
          <SkeletonBlock isInset className="h-14" />
        </div>
        <div className="flex flex-col xl:flex-row">
          <SkeletonBlock isInset className="m-5 h-140 xl:flex-1" />
          <SkeletonBlock isInset className="m-5 h-80 xl:w-94" />
        </div>
      </div>
    </div>
  );
}
