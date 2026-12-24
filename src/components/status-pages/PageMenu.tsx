import { Button, Dropdown, Popover } from "antd";
import { useState } from "react";
import { LuCode, LuEllipsis, LuPencil, LuTrash2 } from "react-icons/lu";
import { useNavigate, useParams } from "react-router";
import { usePermission } from "@/hooks/usePermission";
import { paths } from "@/lib/paths";
import type { OverallStatus, StatusPage } from "@/types/statusPage";
import { BadgeEmbed } from "./BadgeEmbed";

type PageMenuProps = { page: StatusPage; status: OverallStatus; onDelete: (page: StatusPage) => void };

export function PageMenu({ page, status, onDelete }: PageMenuProps) {
  const navigate = useNavigate();
  const canEdit = usePermission("statuspage:edit").allowed;
  const { orgSlug = "" } = useParams();
  const [isBadgeOpen, setIsBadgeOpen] = useState(false);

  return (
    <Popover
      open={isBadgeOpen}
      onOpenChange={(open) => !open && setIsBadgeOpen(false)}
      trigger="click"
      placement="bottomRight"
      content={
        <div className="w-80 max-w-[calc(100vw-4rem)]">
          <BadgeEmbed slug={page.slug} title={page.title} status={status} />
        </div>
      }
    >
      <Dropdown
        trigger={["click"]}
        placement="bottomRight"
        menu={{
          items: [
            {
              key: "edit",
              icon: <LuPencil />,
              label: "Edit",
              disabled: !canEdit,
              onClick: () => navigate(paths.statusPageEdit(orgSlug, page.id)),
            },
            { key: "badge", icon: <LuCode />, label: "Copy badge", onClick: () => setIsBadgeOpen(true) },
            { type: "divider" },
            {
              key: "delete",
              icon: <LuTrash2 />,
              label: "Delete",
              danger: true,
              disabled: !canEdit,
              onClick: () => onDelete(page),
            },
          ],
        }}
      >
        <Button type="text" size="small" aria-label={`Actions for ${page.title}`} icon={<LuEllipsis />} />
      </Dropdown>
    </Popover>
  );
}
