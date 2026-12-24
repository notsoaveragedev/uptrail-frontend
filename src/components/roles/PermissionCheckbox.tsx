import { Checkbox, Tooltip } from "antd";
import { permissionTitle, requiredBy } from "@/lib/permissions";
import type { PermissionResource } from "@/types/rbac";

type PermissionCheckboxProps = {
  resource: PermissionResource;
  permission: string;
  label: string;
  isLabelled: boolean;
  selected: Set<string>;
  baseline?: Set<string>;
  allowed?: Set<string>;
  isReadOnly: boolean;
  onToggle: () => void;
};

export function PermissionCheckbox({
  resource,
  permission,
  label,
  isLabelled,
  selected,
  baseline,
  allowed,
  isReadOnly,
  onToggle,
}: PermissionCheckboxProps) {
  const isChecked = selected.has(permission);
  const isChanged = baseline !== undefined && baseline.has(permission) !== isChecked;
  const isOutOfReach = allowed !== undefined && !allowed.has(permission);
  const isNeeded = Object.values(resource.actions).some((key) => requiredBy(key) === permission && selected.has(key));
  const tooltip =
    isOutOfReach && !isReadOnly
      ? "Your own role doesn't have this."
      : isNeeded && !isReadOnly
        ? `Needed by the other ${resource.label.toLowerCase()} permissions.`
        : permissionTitle(permission);

  return (
    <Tooltip title={tooltip} mouseEnterDelay={0.4}>
      <span className="relative inline-flex">
        <Checkbox
          aria-label={`${label} ${resource.label}`}
          checked={isChecked}
          disabled={isReadOnly || isOutOfReach || (isNeeded && isChecked)}
          onChange={onToggle}
        >
          {isLabelled ? label : null}
        </Checkbox>
        {isChanged && <span aria-hidden className="absolute -top-0.5 -right-2 size-1.5 rounded-full bg-accent" />}
      </span>
    </Tooltip>
  );
}
