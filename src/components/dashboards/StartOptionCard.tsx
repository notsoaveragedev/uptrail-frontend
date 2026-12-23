import { LuPlus } from "react-icons/lu";
import { plural } from "@/lib/format";
import type { DashboardTemplate } from "@/types/dashboard";
import { DashboardThumbnail } from "./DashboardThumbnail";

export function StartOptionCard({ option }: { option: DashboardTemplate }) {
  const count = option.widgets.length;

  return (
    <span className="flex h-full flex-col gap-3">
      <span className="grid-lines flex h-28 items-center justify-center rounded-md border border-line bg-panel p-2">
        {count > 0 ? (
          <DashboardThumbnail layout={option.layouts.lg} widgets={option.widgets} className="h-full" />
        ) : (
          <LuPlus aria-hidden className="size-5 text-subtle" />
        )}
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="flex items-baseline justify-between gap-2">
          <span className="font-medium text-ink">{option.name}</span>
          {count > 0 && <span className="text-xs text-subtle">{plural(count, "widget")}</span>}
        </span>
        <span className="text-xs text-muted">{option.description}</span>
      </span>
    </span>
  );
}
