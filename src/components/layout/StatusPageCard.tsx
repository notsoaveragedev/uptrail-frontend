import { LuExternalLink } from "react-icons/lu";
import { StatusDot } from "@/components/ui/StatusDot";

export function StatusPageCard() {
  return (
    <a
      href="https://status.pixelcraft.io"
      target="_blank"
      rel="noreferrer"
      className="flex flex-col gap-0.5 border-t border-line px-5 py-3 text-ink transition-colors hover:bg-panel hover:text-ink"
    >
      <span className="flex items-center justify-between font-medium">
        Status page
        <LuExternalLink aria-hidden className="size-3.5 text-subtle" />
      </span>
      <span className="flex items-center gap-1.5 text-xs text-degraded">
        <StatusDot />
        Partial outage
      </span>
    </a>
  );
}
