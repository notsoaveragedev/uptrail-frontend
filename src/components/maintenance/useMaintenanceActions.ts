import { useParams } from "react-router";
import { useDeleteMaintenance, useSaveMaintenance } from "@/api/maintenance";
import { useConfirm } from "@/hooks/useConfirm";
import { useToast } from "@/hooks/useToast";
import { maintenancePhase } from "@/lib/maintenance";
import type { MaintenanceWindow } from "@/types/maintenance";

const DELETE_EFFECT = {
  recurring: "Every run is removed, including the ones still to come.",
  active: "Alerts for its monitors resume right away.",
  upcoming: "Its monitors will alert as normal at that time.",
  past: "It is removed from the maintenance history.",
};

export function useMaintenanceActions() {
  const { orgSlug = "" } = useParams();
  const toast = useToast();
  const confirm = useConfirm();
  const save = useSaveMaintenance(orgSlug);
  const remove = useDeleteMaintenance(orgSlug);

  async function deleteWindow(entry: MaintenanceWindow) {
    const isConfirmed = await confirm({
      title: `Delete ${entry.title}?`,
      description: DELETE_EFFECT[entry.recurrence ? "recurring" : maintenancePhase(entry, Date.now())],
      confirmLabel: "Delete",
      isDanger: true,
    });
    if (!isConfirmed) return;
    remove.mutate([entry.id]);
    toast.success("Maintenance deleted", entry.title, { label: "Undo", onClick: () => save.mutate(entry) });
  }

  async function endNow(entry: MaintenanceWindow) {
    const isConfirmed = await confirm({
      title: `End ${entry.title} now?`,
      description: entry.showOnStatusPage
        ? "Alerts resume right away and the status page stops showing maintenance."
        : "Alerts resume right away.",
      confirmLabel: "End maintenance",
    });
    if (!isConfirmed) return;
    save.mutate({ ...entry, endsAt: Date.now() });
    toast.success("Maintenance ended", "Alerts are active again.", {
      label: "Undo",
      onClick: () => save.mutate(entry),
    });
  }

  return { deleteWindow, endNow };
}
