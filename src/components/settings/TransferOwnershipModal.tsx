import { useQuery } from "@tanstack/react-query";
import { Button, Modal } from "antd";
import { useState } from "react";
import { useParams } from "react-router";
import { membersQuery, useSaveMember } from "@/api/members";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { useToast } from "@/hooks/useToast";
import { findOrganization } from "@/lib/currentOrg";
import { ADMIN_ROLE_ID, OWNER_ROLE_ID } from "@/lib/members";
import { CURRENT_MEMBER_ID } from "@/mocks/team";

type TransferOwnershipModalProps = { open: boolean; onClose: () => void };

export function TransferOwnershipModal({ open, onClose }: TransferOwnershipModalProps) {
  return (
    <Modal open={open} onCancel={onClose} title="Transfer ownership" footer={null} destroyOnHidden width="28rem">
      <TransferForm onClose={onClose} />
    </Modal>
  );
}

function TransferForm({ onClose }: { onClose: () => void }) {
  const { orgSlug = "" } = useParams();
  const toast = useToast();
  const save = useSaveMember(orgSlug);
  const { data: members = [] } = useQuery(membersQuery(orgSlug));
  const [memberId, setMemberId] = useState<string | null>(null);
  const you = members.find((member) => member.id === CURRENT_MEMBER_ID);
  const nextOwner = members.find((member) => member.id === memberId);
  const candidates = members.filter((member) => member.roleId !== OWNER_ROLE_ID);

  async function transfer() {
    if (!you || !nextOwner) return;
    try {
      await save.mutateAsync({ ...nextOwner, roleId: OWNER_ROLE_ID });
      await save.mutateAsync({ ...you, roleId: ADMIN_ROLE_ID });
    } catch {
      toast.error("Couldn't transfer ownership", "Nothing was lost. Check the Members page, then try again.");
      return;
    }
    onClose();
    toast.success(`${nextOwner.name} is now the Owner`, "You're an Admin.");
  }

  return (
    <div className="flex flex-col gap-5 pt-2">
      <p className="text-muted">
        The new Owner controls {findOrganization(orgSlug).name}, including deleting it. You become an Admin and can't
        take ownership back yourself.
      </p>
      <CustomSelect
        label="New owner"
        placeholder="Pick a member"
        showSearch={{ optionFilterProp: "label" }}
        value={memberId}
        onChange={setMemberId}
        options={candidates.map((member) => ({ value: member.id, label: member.name }))}
        hint={candidates.length === 0 ? "Invite someone first." : undefined}
      />
      <div className="flex justify-end gap-2">
        <Button onClick={onClose}>Cancel</Button>
        <Button type="primary" danger disabled={!nextOwner} loading={save.isPending} onClick={transfer}>
          Transfer ownership
        </Button>
      </div>
    </div>
  );
}
