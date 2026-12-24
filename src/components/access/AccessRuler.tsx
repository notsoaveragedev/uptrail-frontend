import { accessText, isReadPermission, PERMISSION_RESOURCES } from "@/lib/permissions";

type AccessRulerProps = {
  permissions: Set<string>;
  baseline?: Set<string>;
  activeKey?: string | null;
  delayMs?: number;
  className?: string;
};

export function AccessRuler({ permissions, baseline, activeKey, delayMs = 0, className = "h-4" }: AccessRulerProps) {
  return (
    <span
      role="img"
      aria-label={accessText(permissions)}
      style={{ animationDelay: `${delayMs}ms` }}
      className={`phase-bar flex w-full gap-1 ${className}`}
    >
      {PERMISSION_RESOURCES.map((resource) => {
        const keys = Object.values(resource.actions);
        return (
          <span key={resource.key} style={{ flexGrow: keys.length }} className="flex basis-0 gap-px">
            {keys.map((key) => (
              <span
                key={key}
                data-permission={key}
                className={`flex h-full flex-1 items-end rounded-xs ${key === activeKey ? "bg-line" : ""}`}
              >
                <span
                  className={`w-full rounded-xs transition-[height,background-color] duration-120 ${markClass(key, permissions, baseline)}`}
                />
              </span>
            ))}
          </span>
        );
      })}
    </span>
  );
}

function markClass(key: string, permissions: Set<string>, baseline?: Set<string>) {
  const isOn = permissions.has(key);
  const isChanged = baseline !== undefined && baseline.has(key) !== isOn;
  if (!isOn) return `h-0.5 ${isChanged ? "bg-accent" : "bg-line-strong"}`;
  if (isReadPermission(key)) return `h-1/2 ${isChanged ? "bg-accent" : "bg-muted"}`;
  return `h-full ${isChanged ? "bg-accent" : "bg-ink"}`;
}
