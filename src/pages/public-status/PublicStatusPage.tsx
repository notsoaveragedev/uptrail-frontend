import { useParams } from "react-router";
import { subscribeToStatus } from "@/api/publicStatus";
import { StatusPageNotFound } from "@/components/public-status/StatusPageNotFound";
import { StatusPageSkeleton } from "@/components/public-status/StatusPageSkeleton";
import { StatusPageView } from "@/components/public-status/StatusPageView";
import { StatusUnavailable } from "@/components/public-status/StatusUnavailable";
import { useStatusSnapshot } from "@/components/public-status/useStatusSnapshot";
import { isNotFoundError } from "@/lib/publicStatus";

export function PublicStatusPage() {
  const { slug = "" } = useParams();
  const { data, error, isError } = useStatusSnapshot(slug);

  if (isNotFoundError(error)) return <StatusPageNotFound />;
  if (!data && isError) return <StatusUnavailable />;
  if (!data) return <StatusPageSkeleton />;

  return (
    <>
      <title>{`${data.snapshot.title} status`}</title>
      <StatusPageView
        snapshot={data.snapshot}
        checkedAt={data.checkedAt}
        isStale={isError}
        onSubscribe={(email) => subscribeToStatus(slug, email)}
      />
    </>
  );
}
