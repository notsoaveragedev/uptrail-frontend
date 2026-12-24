import { useQuery } from "@tanstack/react-query";
import { Button } from "antd";
import { Suspense } from "react";
import { useParams } from "react-router";
import { membersQuery } from "@/api/members";
import { monitorsQuery } from "@/api/monitors";
import { statusPagesQuery } from "@/api/statusPages";
import { useConfirm } from "@/hooks/useConfirm";
import { useLazyDisclosure } from "@/hooks/useLazyDisclosure";
import { useExitOrganization, useLeaveOrganization } from "@/hooks/useLeaveOrganization";
import { useCurrentRole } from "@/hooks/usePermission";
import { useToast } from "@/hooks/useToast";
import { findOrganization } from "@/lib/currentOrg";
import { plural } from "@/lib/format";
import { lazyComponent } from "@/lib/lazyPage";
import { OWNER_ROLE_ID } from "@/lib/members";
import { ActionRow } from "./SettingsRow";

const TransferOwnershipModal = lazyComponent(() => import("./TransferOwnershipModal"), "TransferOwnershipModal");

export function OrgDangerRows() {
  const { orgSlug = "" } = useParams();
  const { granted } = useCurrentRole();
  const leave = useLeaveOrganization();
  const transfer = useLazyDisclosure();
  const { data: members = [] } = useQuery(membersQuery(orgSlug));
  const owners = members.filter((member) => member.roleId === OWNER_ROLE_ID).map((member) => member.name);
  const isOwner = granted.has("org:delete");

  return (
    <div className="divide-y divide-line border-t border-line">
      {granted.has("org:transfer") && (
        <ActionRow
          title="Transfer ownership"
          description="Make another member the Owner. You become an Admin."
          action={<Button onClick={transfer.open}>Transfer ownership</Button>}
        />
      )}
      {(!isOwner || owners.length > 1) && (
        <ActionRow
          title="Leave organization"
          description={
            isOwner
              ? "The other Owners keep running it."
              : `Only an Owner can transfer or delete it${owners.length > 0 ? `: ${owners.join(", ")}` : ""}.`
          }
          action={
            <Button danger onClick={() => leave(findOrganization(orgSlug))}>
              Leave organization
            </Button>
          }
        />
      )}
      {isOwner && <DeleteRow memberCount={members.length} />}
      <Suspense fallback={null}>
        {transfer.hasOpened && <TransferOwnershipModal open={transfer.isOpen} onClose={transfer.close} />}
      </Suspense>
    </div>
  );
}

function DeleteRow({ memberCount }: { memberCount: number }) {
  const { orgSlug = "" } = useParams();
  const confirm = useConfirm();
  const toast = useToast();
  const exit = useExitOrganization();
  const { data: monitors = [] } = useQuery(monitorsQuery(orgSlug));
  const { data: pages = [] } = useQuery(statusPagesQuery(orgSlug));

  async function deleteOrg() {
    const org = findOrganization(orgSlug);
    const isConfirmed = await confirm({
      title: `Delete ${org.name}?`,
      description: "This can't be undone. Everything in the organization is deleted for every member.",
      isDanger: true,
      typeToConfirm: {
        expected: org.slug,
        consequences: [
          `${plural(monitors.length, "monitor")} and all check history`,
          `${plural(pages.length, "status page")} and their subscribers`,
          `${plural(memberCount, "member")} lose access`,
        ],
      },
      confirmLabel: "Delete organization",
    });
    if (!isConfirmed) return;
    exit(org);
    toast.success(`${org.name} deleted`);
  }

  return (
    <ActionRow
      title="Delete organization"
      description="Deletes every monitor, dashboard, status page and member."
      action={
        <Button danger onClick={deleteOrg}>
          Delete organization
        </Button>
      }
    />
  );
}
