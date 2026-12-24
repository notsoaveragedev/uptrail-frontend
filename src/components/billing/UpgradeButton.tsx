import { Tooltip } from "antd";
import { LinkButton } from "@/components/ui/LinkButton";
import { usePermission } from "@/hooks/usePermission";
import { paths } from "@/lib/paths";

export function UpgradeButton({ orgSlug }: { orgSlug: string }) {
  const check = usePermission("billing:manage");

  return (
    <Tooltip title={check.reason}>
      <span className="inline-flex">
        <LinkButton type="primary" size="small" disabled={!check.allowed} to={paths.upgrade(orgSlug)}>
          Upgrade to Pro
        </LinkButton>
      </span>
    </Tooltip>
  );
}
