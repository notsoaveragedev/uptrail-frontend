import { Outlet } from "react-router";
import { SessionGuard } from "@/components/session/SessionGuard";
import { IS_AUTH_ENABLED } from "@/lib/session";

export function SessionLayout() {
  return (
    <>
      <Outlet />
      {IS_AUTH_ENABLED && <SessionGuard />}
    </>
  );
}
