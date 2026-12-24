import { SkeletonBlock } from "@/components/ui/SkeletonBlock";

export function IncidentsSkeleton() {
  return (
    <div aria-busy aria-label="Loading incidents" className="divide-y divide-line">
      <div className="flex h-24 items-center gap-8 px-4">
        <SkeletonBlock isInset className="h-10 w-32" />
        <SkeletonBlock isInset className="h-10 w-32" />
        <SkeletonBlock isInset className="h-10 flex-1 max-md:hidden" />
      </div>
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="flex h-16 items-center gap-8 px-4">
          <SkeletonBlock isInset className="h-9 flex-1" />
          <SkeletonBlock isInset className="h-2 w-80 max-md:hidden" />
          <SkeletonBlock isInset className="h-9 w-20" />
        </div>
      ))}
    </div>
  );
}
