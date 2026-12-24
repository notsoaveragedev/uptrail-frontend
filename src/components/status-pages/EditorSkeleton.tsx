import { SkeletonBlock } from "@/components/ui/SkeletonBlock";

export function EditorSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-5 lg:h-[calc(100dvh-6.5rem)]">
      <div className="flex flex-col gap-3">
        <SkeletonBlock isInset className="h-4 w-48" />
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <SkeletonBlock isInset className="h-7 w-56" />
            <SkeletonBlock isInset className="h-4 w-80" />
          </div>
          <SkeletonBlock isInset className="h-8 w-64" />
        </div>
      </div>
      <div className="flex min-h-120 flex-1 overflow-hidden rounded-lg border border-line bg-card">
        <div className="flex w-full flex-col gap-5 p-4 lg:w-92 lg:border-r lg:border-line">
          <SkeletonBlock isInset className="h-8" />
          <SkeletonBlock isInset className="h-14" />
          <SkeletonBlock isInset className="h-20" />
          <SkeletonBlock isInset className="h-40" />
        </div>
        <div className="flex-1 bg-panel p-4 max-lg:hidden">
          <SkeletonBlock isInset className="h-full" />
        </div>
      </div>
    </div>
  );
}
