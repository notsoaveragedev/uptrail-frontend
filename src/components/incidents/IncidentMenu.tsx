import { Button, Dropdown } from "antd";
import { LuEllipsis, LuLink, LuTrash2 } from "react-icons/lu";
import { useNavigate, useParams } from "react-router";
import { useDeleteIncident, useRestoreIncident } from "@/api/incidents";
import { useConfirm } from "@/hooks/useConfirm";
import { useCopy } from "@/hooks/useCopy";
import { useToast } from "@/hooks/useToast";
import { SEVERITIES, SEVERITY_LABELS } from "@/lib/alerts";
import { paths } from "@/lib/paths";
import type { Severity } from "@/types/alerts";
import type { Incident } from "@/types/incident";
import { useIncidentActions } from "./useIncidentActions";

export function IncidentMenu({ incident }: { incident: Incident }) {
  return (
    <Dropdown trigger={["click"]} placement="bottomRight" menu={useIncidentMenu(incident)}>
      <Button aria-label="More incident actions" icon={<LuEllipsis />} />
    </Dropdown>
  );
}

function useIncidentMenu(incident: Incident) {
  const { orgSlug = "" } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const copy = useCopy();
  const actions = useIncidentActions();
  const deleteIncident = useDeleteIncident(orgSlug);
  const restoreIncident = useRestoreIncident(orgSlug);

  async function remove() {
    const isConfirmed = await confirm({
      title: `Delete ${incident.id}?`,
      description: "The incident and its timeline are removed for everyone, including the status page.",
      confirmLabel: "Delete",
      isDanger: true,
    });
    if (!isConfirmed) return;
    deleteIncident.mutate([incident.id]);
    navigate(paths.incidents(orgSlug));
    toast.success(`${incident.id} deleted`, incident.title, {
      label: "Undo",
      onClick: () => restoreIncident.mutate(incident),
    });
  }

  function handleClick(key: string) {
    if (key === "copy") copy(`${window.location.origin}${paths.incident(orgSlug, incident.id)}`, "Link copied");
    else if (key === "delete") remove();
    else if (key !== incident.severity) actions.setSeverity(incident, key as Severity);
  }

  return {
    items: [
      {
        key: "severity",
        label: "Change severity",
        children: [...SEVERITIES].reverse().map((severity) => ({
          key: severity,
          label: SEVERITY_LABELS[severity],
          disabled: severity === incident.severity,
        })),
      },
      { key: "copy", icon: <LuLink />, label: "Copy link" },
      { type: "divider" as const },
      { key: "delete", icon: <LuTrash2 />, label: "Delete incident", danger: true },
    ],
    onClick: ({ key }: { key: string }) => handleClick(key),
  };
}
