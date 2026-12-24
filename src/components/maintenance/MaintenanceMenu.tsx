import { Button, Dropdown } from "antd";
import { LuCopy, LuEllipsis, LuPencil, LuTrash2 } from "react-icons/lu";
import type { MaintenanceWindow } from "@/types/maintenance";
import { useMaintenanceActions } from "./useMaintenanceActions";

export type WindowHandlers = {
  onEdit: (entry: MaintenanceWindow) => void;
  onDuplicate: (entry: MaintenanceWindow) => void;
};

type MaintenanceMenuProps = WindowHandlers & { entry: MaintenanceWindow; className?: string };

export function MaintenanceMenu({ entry, onEdit, onDuplicate, className = "" }: MaintenanceMenuProps) {
  const actions = useMaintenanceActions();

  return (
    <Dropdown
      trigger={["click"]}
      placement="bottomRight"
      menu={{
        items: [
          { key: "edit", icon: <LuPencil />, label: "Edit", onClick: () => onEdit(entry) },
          { key: "duplicate", icon: <LuCopy />, label: "Duplicate", onClick: () => onDuplicate(entry) },
          { type: "divider" },
          {
            key: "delete",
            icon: <LuTrash2 />,
            danger: true,
            label: "Delete",
            onClick: () => actions.deleteWindow(entry),
          },
        ],
      }}
    >
      <Button
        type="text"
        size="small"
        aria-label={`Actions for ${entry.title}`}
        icon={<LuEllipsis />}
        className={className}
      />
    </Dropdown>
  );
}
