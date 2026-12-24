import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { subscribersQuery } from "@/api/statusPages";

export function SubscriberCount({ pageId }: { pageId: string }) {
  const { orgSlug = "" } = useParams();
  const { data: subscribers } = useQuery(subscribersQuery(orgSlug, pageId));
  return <span className="font-mono">{subscribers?.length ?? "—"}</span>;
}
