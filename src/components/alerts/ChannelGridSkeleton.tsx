import { SkeletonBlock } from "@/components/ui/SkeletonBlock";

export function ChannelGridSkeleton() {
  return (
    <div aria-busy aria-label="Loading channels" className="grid gap-px bg-line md:grid-cols-2">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="flex h-51 flex-col gap-4 bg-card p-4">
          <SkeletonBlock isInset className="h-9 w-40" />
          <SkeletonBlock isInset className="h-12" />
          <SkeletonBlock isInset className="mt-auto h-7 w-48" />
        </div>
      ))}
    </div>
  );
}
