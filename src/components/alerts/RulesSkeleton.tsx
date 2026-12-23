import { SkeletonBlock } from "@/components/ui/SkeletonBlock";

export function RulesSkeleton() {
  return (
    <div aria-busy aria-label="Loading rules" className="divide-y divide-line">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="flex h-16 items-center gap-8 px-4">
          <SkeletonBlock isInset className="h-4 w-14" />
          <SkeletonBlock isInset className="h-9 flex-1" />
          <SkeletonBlock isInset className="h-8 w-72 max-md:hidden" />
          <SkeletonBlock isInset className="h-4 w-40 max-md:hidden" />
        </div>
      ))}
    </div>
  );
}
