import { SkeletonBlock } from "@/components/ui/SkeletonBlock";

export function IncidentDetailSkeleton() {
  return (
    <div aria-busy aria-label="Loading incident" className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <SkeletonBlock isInset className="h-4 w-32" />
        <SkeletonBlock isInset className="h-7 w-full max-w-96" />
        <SkeletonBlock isInset className="h-5 w-64" />
      </div>
      <div className="divide-y divide-line rounded-lg border border-line bg-card">
        <div className="flex h-16 items-center justify-between px-4">
          <SkeletonBlock isInset className="h-5 w-48" />
          <SkeletonBlock isInset className="h-8 w-28" />
        </div>
        <div className="grid h-24 grid-cols-4 items-center gap-8 px-4">
          {Array.from({ length: 4 }, (_, index) => (
            <SkeletonBlock key={index} isInset className="h-12" />
          ))}
        </div>
        <div className="p-4">
          <SkeletonBlock isInset className="h-40" />
        </div>
      </div>
      <SkeletonBlock className="h-72 border border-line" />
    </div>
  );
}
