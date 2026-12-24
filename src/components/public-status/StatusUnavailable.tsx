import { StatusPageNotFound } from "./StatusPageNotFound";

export function StatusUnavailable() {
  return (
    <StatusPageNotFound
      eyebrow="Unavailable"
      title="Status is temporarily unavailable"
      description="We couldn't reach the status server. Refresh the page in a minute."
    />
  );
}
