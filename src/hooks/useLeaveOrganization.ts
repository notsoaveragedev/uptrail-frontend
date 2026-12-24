import { useNavigate } from "react-router";
import { useLeaveOrganizations } from "@/api/account";
import { accountOrgStore } from "@/mocks/settingsStore";
import { ONBOARDING_PATH, paths } from "@/lib/paths";
import type { AccountOrganization } from "@/types/account";
import { useConfirm } from "./useConfirm";
import { useToast } from "./useToast";

export function useExitOrganization() {
  const navigate = useNavigate();
  const removeOrgs = useLeaveOrganizations();

  return (org: AccountOrganization, { shouldStay = false } = {}) => {
    const next = accountOrgStore.list().find((item) => item.id !== org.id);
    if (!next) navigate(ONBOARDING_PATH);
    else if (!shouldStay) navigate(paths.overview(next.slug));
    removeOrgs.mutate([org.id]);
  };
}

export function useLeaveOrganization() {
  const confirm = useConfirm();
  const toast = useToast();
  const exit = useExitOrganization();

  return async (org: AccountOrganization, options?: { shouldStay: boolean }) => {
    const isLastOrg = accountOrgStore.list().length === 1;
    const isConfirmed = await confirm({
      title: `Leave ${org.name}?`,
      description: `You'll lose access to its monitors and dashboards until someone invites you again.${isLastOrg ? " You'll need to create or join another organization." : ""}`,
      confirmLabel: "Leave organization",
      isDanger: true,
    });
    if (!isConfirmed) return;
    exit(org, options);
    toast.info(`You left ${org.name}`);
  };
}
