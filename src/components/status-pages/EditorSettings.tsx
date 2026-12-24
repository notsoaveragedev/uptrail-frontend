import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { ListTabs } from "@/components/ui/ListTabs";
import { useSearchParam } from "@/hooks/useSearchParam";
import { EDITOR_SECTIONS } from "@/lib/statusPages";
import type { Monitor } from "@/types/monitor";
import type { OverallStatus } from "@/types/statusPage";
import { BrandSection } from "./BrandSection";
import { ComponentsSection } from "./ComponentsSection";
import { DisplaySection } from "./DisplaySection";
import { PublishSection } from "./PublishSection";
import { SubscribersSection } from "./SubscribersSection";
import type { StatusPageEditorState } from "./useStatusPageEditor";

type EditorSettingsProps = {
  orgSlug: string;
  editor: StatusPageEditorState;
  monitors: Monitor[];
  status: OverallStatus;
  onFocusComponent: (monitorId: string | null) => void;
};

const TABS = [
  { value: "brand" as const, label: "Brand" },
  { value: "components" as const, label: "Components" },
  { value: "subscribers" as const, label: "Subscribers" },
  { value: "publish" as const, label: "Publish" },
];

function componentIdOf(target: EventTarget) {
  return (target as HTMLElement).closest<HTMLElement>("[data-node]")?.dataset.node ?? null;
}

export function EditorSettings({ orgSlug, editor, monitors, status, onFocusComponent }: EditorSettingsProps) {
  const [section, setSection] = useSearchParam("section", EDITOR_SECTIONS, "brand", { replace: true });
  const { draft, update, change } = editor;

  return (
    <aside aria-label="Page settings" className="flex min-h-0 flex-col lg:w-92 lg:shrink-0 lg:border-r lg:border-line">
      <div className="overflow-x-auto border-b border-line p-3">
        <ListTabs label="Settings section" value={section} onChange={setSection} tabs={TABS} />
      </div>
      <div
        className="min-h-0 flex-1 overflow-y-auto p-4"
        onFocus={(event) => onFocusComponent(componentIdOf(event.target))}
        onBlur={() => onFocusComponent(null)}
      >
        <SectionErrorBoundary key={section}>
          {section === "brand" && <BrandSection page={draft} onChange={update} />}
          {section === "components" && (
            <div className="flex flex-col gap-5">
              <ComponentsSection page={draft} monitors={monitors} onChange={change} />
              <div className="-mx-4 border-t border-line" />
              <DisplaySection options={draft.options} onChange={(options) => update({ options })} />
            </div>
          )}
          {section === "subscribers" && <SubscribersSection orgSlug={orgSlug} pageId={draft.id} slug={draft.slug} />}
          {section === "publish" && (
            <PublishSection
              page={draft}
              status={status}
              isPublished={editor.isPublished}
              isPublishing={editor.isPublishing}
              onChange={update}
              onTogglePublish={editor.togglePublish}
              onDelete={editor.remove}
            />
          )}
        </SectionErrorBoundary>
      </div>
    </aside>
  );
}
