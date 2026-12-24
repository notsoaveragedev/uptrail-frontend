import { Tooltip } from "antd";
import { RESOURCE_ICONS } from "@/lib/permissionIcons";
import { PERMISSION_RESOURCES } from "@/lib/permissions";

export function AccessRulerHeader() {
  return (
    <span className="flex w-full gap-1">
      {PERMISSION_RESOURCES.map((resource) => {
        const Icon = RESOURCE_ICONS[resource.key];
        return (
          <Tooltip key={resource.key} title={resource.label}>
            <span
              style={{ flexGrow: Object.keys(resource.actions).length }}
              className="flex min-w-0 basis-0 justify-center border-t border-line-strong pt-1"
            >
              <Icon aria-label={resource.label} className="size-3 shrink-0 text-muted" />
            </span>
          </Tooltip>
        );
      })}
    </span>
  );
}
