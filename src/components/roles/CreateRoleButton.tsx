import { Button, Tooltip, type ButtonProps } from "antd";
import { usePlan } from "@/hooks/usePlan";

export function CreateRoleButton(props: ButtonProps) {
  const { limits } = usePlan();
  if (limits?.customRoles) return <Button {...props} />;

  return (
    <Tooltip title={limits && "Custom roles are part of Pro."}>
      <span className="inline-flex">
        <Button {...props} disabled />
      </span>
    </Tooltip>
  );
}
