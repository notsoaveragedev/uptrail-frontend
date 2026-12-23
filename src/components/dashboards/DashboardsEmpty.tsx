import { LuLayoutDashboard } from "react-icons/lu";
import { EmptyState } from "@/components/ui/EmptyState";
import { TemplateGallery } from "./TemplateGallery";

export function DashboardsEmpty({ onPick }: { onPick: (templateId: string) => void }) {
  return (
    <div className="flex flex-col gap-8">
      <div className="rounded-lg border border-line bg-card">
        <EmptyState
          icon={<LuLayoutDashboard />}
          title="No dashboards yet"
          description="Start from a template or build one from scratch."
        />
      </div>
      <TemplateGallery onPick={onPick} />
    </div>
  );
}
