import { useNow } from "@/hooks/useNow";
import { formatSpan, formatSpanShort } from "@/lib/incidents";

export function LiveDuration({ since }: { since: number }) {
  const now = useNow();
  return (
    <>
      <span aria-hidden>{formatSpan(now - since)}</span>
      <span className="sr-only">{formatSpanShort(now - since)}</span>
    </>
  );
}
