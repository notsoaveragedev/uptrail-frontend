import { Link, type LinkProps } from "react-router";
import { usePermission } from "@/hooks/usePermission";

export function PermissionLink({ permission, className, children, ...props }: LinkProps & { permission: string }) {
  if (!usePermission(permission).allowed) return <span className="truncate font-medium text-ink">{children}</span>;
  return (
    <Link {...props} className={className}>
      {children}
    </Link>
  );
}
