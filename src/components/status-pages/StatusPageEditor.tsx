import { Segmented } from "antd";
import { useDeferredValue, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { SaveBar } from "@/components/ui/SaveBar";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useWindowKeydown } from "@/hooks/useWindowKeydown";
import { paths } from "@/lib/paths";
import { buildStatusSnapshot } from "@/mocks/statusSnapshot";
import type { Incident } from "@/types/incident";
import type { Monitor } from "@/types/monitor";
import type { StatusPage } from "@/types/statusPage";
import { EditorHeader } from "./EditorHeader";
import { EditorSettings } from "./EditorSettings";
import { PreviewPane } from "./PreviewPane";
import { useStatusPageEditor } from "./useStatusPageEditor";

type StatusPageEditorProps = {
  orgSlug: string;
  page: StatusPage;
  monitors: Monitor[];
  incidents: Incident[];
};

type Pane = "settings" | "preview";

const PANE_OPTIONS = [
  { value: "settings" as const, label: "Settings" },
  { value: "preview" as const, label: "Preview" },
];

export function StatusPageEditor({ orgSlug, page, monitors, incidents }: StatusPageEditorProps) {
  const navigate = useNavigate();
  const editor = useStatusPageEditor(orgSlug, page, () => navigate(paths.statusPages(orgSlug)));
  const isStacked = useMediaQuery("(max-width: 1023px)");
  const [pane, setPane] = useState<Pane>("settings");
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const { draft } = editor;
  const deferredDraft = useDeferredValue(draft);
  const snapshot = useMemo(
    () => buildStatusSnapshot(deferredDraft, monitors, incidents),
    [deferredDraft, monitors, incidents],
  );

  useWindowKeydown((event) => {
    if (event.key.toLowerCase() !== "s" || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    if (editor.isDirty) editor.save();
  });

  return (
    <div className="flex flex-col gap-5 lg:h-[calc(100dvh-6.5rem)] lg:min-h-144">
      <title>{`${draft.title.trim() || "Untitled page"} · Status pages · Uptrail`}</title>
      <EditorHeader
        orgSlug={orgSlug}
        page={draft}
        isPublished={editor.isPublished}
        isDirty={editor.isDirty}
        isSaving={editor.isSaving}
        isPublishing={editor.isPublishing}
        hasSaveButton={!isStacked}
        onSave={editor.save}
        onPublish={editor.togglePublish}
      />
      {isStacked && (
        <Segmented<Pane> block aria-label="Editor view" value={pane} onChange={setPane} options={PANE_OPTIONS} />
      )}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-line bg-card lg:flex-row">
        {(!isStacked || pane === "settings") && (
          <EditorSettings
            orgSlug={orgSlug}
            editor={editor}
            monitors={monitors}
            status={snapshot.overall}
            onFocusComponent={setFocusedId}
          />
        )}
        {(!isStacked || pane === "preview") && (
          <PreviewPane snapshot={snapshot} theme={draft.theme} highlightedId={focusedId} />
        )}
      </div>
      <SaveBar
        isVisible={isStacked && editor.isDirty}
        summary="Unsaved changes"
        saveLabel="Save"
        isSaving={editor.isSaving}
        onDiscard={editor.discard}
        onSave={editor.save}
      />
    </div>
  );
}
