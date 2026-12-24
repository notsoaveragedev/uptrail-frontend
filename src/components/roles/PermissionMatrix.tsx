import { Checkbox } from "antd";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import {
  columnKeys,
  columnState,
  dependencyNote,
  PERMISSION_ACTIONS,
  PERMISSION_RESOURCES,
  rowState,
  toggleColumn,
  togglePermission,
  toggleRow,
} from "@/lib/permissions";
import type { PermissionResource } from "@/types/rbac";
import { PermissionCheckbox } from "./PermissionCheckbox";

type PermissionMatrixProps = {
  selected: Set<string>;
  onChange: (next: Set<string>, note: string | null) => void;
  baseline?: Set<string>;
  allowed?: Set<string>;
  isReadOnly?: boolean;
  isCompact?: boolean;
};

export function PermissionMatrix({
  selected,
  onChange,
  baseline,
  allowed,
  isReadOnly = false,
  isCompact = false,
}: PermissionMatrixProps) {
  const isPhone = useMediaQuery("(max-width: 767px)");
  const cellPadding = isCompact ? "px-2 py-1.5" : "px-3 py-2.5";

  function commit(next: Set<string>, clicked: string[]) {
    const reachable = allowed ? new Set([...next].filter((key) => allowed.has(key))) : next;
    onChange(reachable, dependencyNote(selected, reachable, clicked));
  }

  function cell(resource: PermissionResource, permission: string, label: string, isLabelled = false) {
    return (
      <PermissionCheckbox
        resource={resource}
        permission={permission}
        label={label}
        isLabelled={isLabelled}
        selected={selected}
        baseline={baseline}
        allowed={allowed}
        isReadOnly={isReadOnly}
        onToggle={() => commit(togglePermission(selected, permission), [permission])}
      />
    );
  }

  function rowHeading(resource: PermissionResource) {
    const keys = Object.values(resource.actions);
    const state = rowState(selected, resource, allowed);
    return (
      <span className="flex items-center gap-2.5">
        {!isReadOnly && (
          <Checkbox
            aria-label={`All ${resource.label} permissions`}
            checked={state.checked}
            indeterminate={state.indeterminate}
            disabled={!keys.some((key) => !allowed || allowed.has(key))}
            onChange={() => commit(toggleRow(selected, resource, allowed), keys)}
          />
        )}
        <span className="font-medium text-ink">{resource.label}</span>
        <span className="font-mono text-xs text-muted">
          {keys.filter((key) => selected.has(key)).length}/{keys.length}
        </span>
      </span>
    );
  }

  if (isPhone) {
    return (
      <ul className="divide-y divide-line">
        {PERMISSION_RESOURCES.map((resource) => (
          <li key={resource.key} className="flex flex-col gap-2 px-4 py-3">
            {rowHeading(resource)}
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {PERMISSION_ACTIONS.map(({ key, label }) => {
                const permission = resource.actions[key];
                return permission && <span key={key}>{cell(resource, permission, label, true)}</span>;
              })}
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <table className="w-full border-collapse">
      <caption className="sr-only">Permissions by resource and action</caption>
      <thead>
        <tr className="border-b border-line bg-panel text-left text-xs">
          <th scope="col" className={`${cellPadding} pl-4 font-medium text-muted`}>
            Resource
          </th>
          {PERMISSION_ACTIONS.map((action) => {
            const state = columnState(selected, action.key, allowed);
            return (
              <th key={action.key} scope="col" className={`${cellPadding} w-20 text-center font-medium text-muted`}>
                <span className="inline-flex flex-col items-center gap-1">
                  {action.label}
                  {!isReadOnly && (
                    <Checkbox
                      aria-label={`All ${action.label.toLowerCase()} permissions`}
                      checked={state.checked}
                      indeterminate={state.indeterminate}
                      onChange={() =>
                        commit(toggleColumn(selected, action.key, allowed), columnKeys(action.key, allowed))
                      }
                    />
                  )}
                </span>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {PERMISSION_RESOURCES.map((resource) => (
          <tr key={resource.key} className="border-b border-line last:border-b-0 hover:bg-hover/50">
            <th scope="row" className={`${cellPadding} pl-4 text-left font-normal`}>
              {rowHeading(resource)}
            </th>
            {PERMISSION_ACTIONS.map(({ key, label }) => {
              const permission = resource.actions[key];
              return (
                <td key={key} className={`${cellPadding} text-center`}>
                  {permission && cell(resource, permission, label)}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
