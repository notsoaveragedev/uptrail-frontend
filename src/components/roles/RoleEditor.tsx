import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useSaveRole } from "@/api/roles";
import { AccessRuler } from "@/components/access/AccessRuler";
import { AccessRulerHeader } from "@/components/access/AccessRulerHeader";
import { SettingsFrame } from "@/components/settings/SettingsFrame";
import { CustomInput } from "@/components/ui/CustomInput";
import { SaveBar } from "@/components/ui/SaveBar";
import { useCurrentRole, usePermission } from "@/hooks/usePermission";
import { usePlan } from "@/hooks/usePlan";
import { useToast } from "@/hooks/useToast";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { plural } from "@/lib/format";
import { membersWithRole } from "@/lib/members";
import { paths } from "@/lib/paths";
import { ALL_PERMISSIONS, canGrantRole, expandPermissions, permissionDiff } from "@/lib/permissions";
import { isRoleNameTaken } from "@/lib/roles";
import type { Member } from "@/types/member";
import type { Role } from "@/types/rbac";
import { PermissionMatrix } from "./PermissionMatrix";
import { RoleDiffModal } from "./RoleDiffModal";
import { RoleSummary } from "./RoleSummary";

const NAME_FIELD_ID = "role-name";

type RoleEditorProps = {
  role: Role;
  roles: Role[];
  members: Member[];
};

export function RoleEditor({ role, roles, members }: RoleEditorProps) {
  const navigate = useNavigate();
  const toast = useToast();
  const { orgSlug = "" } = useParams();
  const save = useSaveRole(orgSlug);
  const canManage = usePermission("role:manage");
  const { granted } = useCurrentRole();
  const grantCheck = canGrantRole(granted, role);
  const { limits } = usePlan();
  const lockReason =
    canManage.reason ?? grantCheck.reason ?? (limits?.customRoles === false ? "Editing custom roles needs Pro." : null);
  const isReadOnly = role.isSystem || lockReason !== null;
  const [saved] = useState(() => expandPermissions(role.permissions));
  const [selected, setSelected] = useState(saved);
  const [name, setName] = useState(role.name);
  const [description, setDescription] = useState(role.description);
  const [note, setNote] = useState<string | null>(null);
  const [isReviewing, setIsReviewing] = useState(false);

  const diff = permissionDiff(saved, selected);
  const detailsChanged = name.trim() !== role.name || description.trim() !== role.description;
  const changeCount = diff.added.length + diff.removed.length + (detailsChanged ? 1 : 0);
  const nameError = !name.trim()
    ? "Name the role."
    : isRoleNameTaken(name, roles, role.id)
      ? "That name is taken."
      : null;
  const guard = useUnsavedChangesGuard({
    isDirty: changeCount > 0,
    title: "Discard changes to this role?",
    description: "Your permission changes haven't been saved.",
  });

  function discard() {
    setSelected(saved);
    setName(role.name);
    setDescription(role.description);
    setNote(null);
  }

  function review() {
    if (nameError) document.getElementById(NAME_FIELD_ID)?.focus();
    else setIsReviewing(true);
  }

  async function confirmSave() {
    try {
      await save.mutateAsync({
        ...role,
        name: name.trim(),
        description: description.trim(),
        permissions: [...selected],
        updatedAt: Date.now(),
      });
    } catch {
      toast.error("Couldn't save the role", "Your changes are still here. Try again.");
      return;
    }
    guard.allowLeave();
    setIsReviewing(false);
    toast.success(`${name.trim()} saved`, plural(membersWithRole(members, role.id).length, "member") + " updated");
    navigate(paths.settings(orgSlug, "roles"));
  }

  return (
    <div className="flex flex-col gap-4">
      <SettingsFrame title={role.name}>
        {isReadOnly ? (
          <ReadOnlyIntro role={role} reason={lockReason} />
        ) : (
          <div className="grid gap-4 border-b border-line p-4 md:grid-cols-[18rem_minmax(0,1fr)] md:p-5">
            <CustomInput
              id={NAME_FIELD_ID}
              label="Name"
              value={name}
              maxLength={40}
              error={nameError}
              onChange={(event) => setName(event.target.value)}
            />
            <CustomInput
              label="Description"
              value={description}
              maxLength={140}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
        )}
        <div className="flex flex-col gap-3 border-b border-line px-4 py-4 md:px-5">
          <p className="text-muted">
            <span className="text-ink">
              {selected.size} of {ALL_PERMISSIONS.length} permissions
            </span>
            {diff.added.length > 0 && `, ${diff.added.length} added`}
            {diff.removed.length > 0 && `, ${diff.removed.length} removed`}
          </p>
          <div className="flex flex-col gap-1.5">
            <AccessRuler permissions={selected} baseline={saved} className="h-6" />
            <AccessRulerHeader />
          </div>
        </div>
        <div className="grid xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0">
            <PermissionMatrix
              selected={selected}
              allowed={isReadOnly ? undefined : granted}
              baseline={saved}
              isReadOnly={isReadOnly}
              onChange={(next, nextNote) => {
                setSelected(next);
                setNote(nextNote);
              }}
            />
            {!isReadOnly && (
              <p aria-live="polite" className="min-h-9 border-t border-line px-4 py-2 text-xs text-muted">
                {note ?? "Every other permission needs read, so it turns on by itself."}
              </p>
            )}
          </div>
          <div className="border-line max-xl:border-t xl:border-l">
            <RoleSummary selected={selected} />
          </div>
        </div>
      </SettingsFrame>
      {!isReadOnly && (
        <SaveBar
          isVisible={changeCount > 0}
          summary={`${plural(changeCount, "unsaved change")}`}
          saveLabel="Review & save"
          onDiscard={discard}
          onSave={review}
        />
      )}
      <RoleDiffModal
        open={isReviewing}
        roleName={name.trim() || role.name}
        added={diff.added}
        removed={diff.removed}
        detailsChanged={detailsChanged}
        affected={membersWithRole(members, role.id)}
        isSaving={save.isPending}
        onCancel={() => setIsReviewing(false)}
        onConfirm={confirmSave}
      />
    </div>
  );
}

function ReadOnlyIntro({ role, reason }: { role: Role; reason: string | null }) {
  return (
    <div className="flex flex-col gap-1 border-b border-line px-4 py-4 md:px-5">
      <p className="text-ink">{role.description}</p>
      <p className="text-muted">
        {role.isSystem ? "Built-in role, read-only. Clone it to make changes." : `Read-only. ${reason}`}
      </p>
    </div>
  );
}
