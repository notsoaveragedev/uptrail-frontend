import { useParams } from "react-router";
import { useSaveBilling } from "@/api/billing";
import { downgradeLosses, formatCents, isOverFreeLimits, nextRenewalAt } from "@/lib/billing";
import { findOrganization } from "@/lib/currentOrg";
import { formatLongDate } from "@/lib/format";
import { PRO_PRICE_CENTS } from "@/lib/plans";
import type { OrgBilling } from "@/types/billing";
import { useConfirm } from "./useConfirm";
import { useToast } from "./useToast";

export function useBillingActions(billing: OrgBilling) {
  const { orgSlug = "" } = useParams();
  const save = useSaveBilling(orgSlug);
  const confirm = useConfirm();
  const toast = useToast();
  const renewal = billing.renewsAt ? formatLongDate(billing.renewsAt) : "the end of this period";

  async function apply(changes: Partial<OrgBilling>) {
    try {
      await save.mutateAsync(changes);
      return true;
    } catch {
      toast.error("Couldn't update your plan", "Nothing was charged. Try again.");
      return false;
    }
  }

  async function switchCycle() {
    if (billing.cycle === "yearly") {
      const isConfirmed = await confirm({
        title: "Switch to monthly billing?",
        description: `You'll pay ${formatCents(PRO_PRICE_CENTS.monthly)} a month from ${renewal}. Your yearly plan runs until then.`,
        confirmLabel: "Switch to monthly",
      });
      if (isConfirmed && (await apply({ nextCycle: "monthly" }))) {
        toast.success("Monthly billing scheduled", `It starts on ${renewal}.`);
      }
      return;
    }
    const isConfirmed = await confirm({
      title: "Switch to yearly billing?",
      description: `You'll pay ${formatCents(PRO_PRICE_CENTS.yearly)} today for 12 months, minus what's left of this month. That's 2 months free.`,
      confirmLabel: "Switch to yearly",
    });
    const renewsAt = nextRenewalAt("yearly");
    if (isConfirmed && (await apply({ cycle: "yearly", nextCycle: null, renewsAt }))) {
      toast.success("Switched to yearly billing", `Your next renewal is ${formatLongDate(renewsAt)}.`);
    }
  }

  async function keepYearly() {
    if (await apply({ nextCycle: null })) toast.success("Staying on yearly billing", `Renews on ${renewal}.`);
  }

  async function resume() {
    if (await apply({ status: "active" })) toast.success("Pro resumed", `Your plan renews on ${renewal}.`);
  }

  async function cancelPlan() {
    const isConfirmed = await confirm({
      title: `Cancel Pro for ${findOrganization(orgSlug).name}?`,
      description: `You keep Pro until ${renewal}. After that:`,
      isDanger: true,
      confirmLabel: "Cancel Pro",
      typeToConfirm: isOverFreeLimits(billing)
        ? { expected: orgSlug, consequences: downgradeLosses(billing) }
        : undefined,
    });
    if (!isConfirmed || !(await apply({ status: "canceling" }))) return;
    toast.warning("Pro cancelled", `You keep Pro until ${renewal}.`, {
      label: "Undo",
      onClick: () => apply({ status: billing.status }),
    });
  }

  return { switchCycle, keepYearly, resume, cancelPlan };
}
