import { SkeletonBlock } from "@/components/ui/SkeletonBlock";

export function MaintenanceSkeleton() {
  return (
    <div aria-busy aria-label="Loading maintenance" className="divide-y divide-line">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="flex h-15 items-center gap-8 px-4">
          <SkeletonBlock isInset className="h-8 flex-1" />
          <SkeletonBlock isInset className="h-8 w-44 max-md:hidden" />
          <SkeletonBlock isInset className="h-3 w-88 max-md:hidden" />
          <SkeletonBlock isInset className="h-4 w-32" />
        </div>
      ))}
    </div>
  );
}
