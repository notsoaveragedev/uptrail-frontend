import { useQuery } from "@tanstack/react-query";
import { Button } from "antd";
import { Suspense, useState } from "react";
import { LuPlus } from "react-icons/lu";
import { useParams } from "react-router";
import {
  alertChannelsQuery,
  alertEventsQuery,
  alertRulesQuery,
  useDeleteAlertChannel,
  useSaveAlertChannel,
} from "@/api/alerts";
import { ChannelCard } from "@/components/alerts/ChannelCard";
import { ChannelGridSkeleton } from "@/components/alerts/ChannelGridSkeleton";
import { ChannelTypeCells } from "@/components/alerts/ChannelTypeCells";
import { SectionErrorBoundary } from "@/components/errors/SectionErrorBoundary";
import { MetaList } from "@/components/ui/MetaList";
import { useConfirm } from "@/hooks/useConfirm";
import { useToast } from "@/hooks/useToast";
import { rulesUsing } from "@/lib/alertLists";
import { plural } from "@/lib/format";
import { lazyComponent } from "@/lib/lazyPage";
import type { AlertChannel, ChannelType } from "@/types/alerts";

const ChannelModal = lazyComponent(() => import("@/components/alerts/ChannelModal"), "ChannelModal");

type ModalState = { isOpen: boolean; channel: AlertChannel | null; initialType?: ChannelType };

export function AlertChannelsPage() {
  const { orgSlug = "" } = useParams();
  const toast = useToast();
  const confirm = useConfirm();
  const { data: channels = [], isPending } = useQuery(alertChannelsQuery(orgSlug));
  const { data: rules = [] } = useQuery(alertRulesQuery(orgSlug));
  const { data: events = [] } = useQuery(alertEventsQuery(orgSlug));
  const deleteChannel = useDeleteAlertChannel(orgSlug);
  const saveChannel = useSaveAlertChannel(orgSlug);
  const [modal, setModal] = useState<ModalState | null>(null);

  const openModal = (channel: AlertChannel | null, initialType?: ChannelType) =>
    setModal({ isOpen: true, channel, initialType });

  async function remove(channel: AlertChannel) {
    const usedBy = rulesUsing(rules, channel.id).length;
    const isConfirmed = await confirm({
      title: `Delete ${channel.name}?`,
      description:
        usedBy > 0
          ? `Used by ${plural(usedBy, "rule")}. They will stop notifying this channel.`
          : "No rules use this channel.",
      confirmLabel: "Delete",
      isDanger: true,
    });
    if (!isConfirmed) return;
    deleteChannel.mutate([channel.id]);
    toast.success("Channel deleted", channel.name, { label: "Undo", onClick: () => saveChannel.mutate(channel) });
  }

  return (
    <>
      <title>Alert channels · Uptrail</title>
      <div className="pb-10">
        <div className="overflow-hidden rounded-lg border border-line bg-card">
          <div className="flex items-center justify-between gap-3 border-b border-line p-3 pl-4">
            <MetaList className={`text-muted ${isPending ? "invisible" : ""}`}>
              <span>{plural(channels.length, "channel")}</span>
              <span>{channels.filter((channel) => channel.verified).length} verified</span>
            </MetaList>
            <Button type="primary" icon={<LuPlus />} onClick={() => openModal(null)}>
              Add channel
            </Button>
          </div>
          <SectionErrorBoundary>
            {isPending ? (
              <ChannelGridSkeleton />
            ) : channels.length === 0 ? (
              <ChannelTypeCells onPick={(type) => openModal(null, type)} />
            ) : (
              <ul className="grid-lines -mr-px -mb-px grid grid-cols-[minmax(0,1fr)] bg-panel md:grid-cols-2">
                {channels.map((channel) => (
                  <ChannelCard
                    key={channel.id}
                    channel={channel}
                    events={events}
                    rules={rulesUsing(rules, channel.id)}
                    onEdit={() => openModal(channel)}
                    onDelete={() => remove(channel)}
                  />
                ))}
              </ul>
            )}
          </SectionErrorBoundary>
        </div>
      </div>
      <Suspense fallback={null}>
        {modal && (
          <ChannelModal
            open={modal.isOpen}
            channel={modal.channel}
            initialType={modal.initialType}
            onClose={() => setModal({ ...modal, isOpen: false })}
          />
        )}
      </Suspense>
    </>
  );
}
