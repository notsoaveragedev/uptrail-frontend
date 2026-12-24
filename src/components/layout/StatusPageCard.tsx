import { LuChevronRight } from "react-icons/lu";
import { Link } from "react-router";
import { OverallStatusLabel } from "@/components/status-pages/OverallStatusLabel";
import { useStatusSnapshots } from "@/hooks/useStatusSnapshots";
import { paths } from "@/lib/paths";
import { TONE_RANK } from "@/lib/status";
import { OVERALL_STATUS_TONE } from "@/lib/statusTheme";

export function StatusPageCard({ orgSlug }: { orgSlug: string }) {
  const rows = useStatusSnapshots(orgSlug) ?? [];
  const [worst] = rows
    .filter(({ page }) => page.published)
    .toSorted(
      (a, b) => TONE_RANK[OVERALL_STATUS_TONE[a.snapshot.overall]] - TONE_RANK[OVERALL_STATUS_TONE[b.snapshot.overall]],
    );
  if (!worst) return null;

  return (
    <Link
      to={paths.statusPages(orgSlug)}
      className="flex flex-col gap-0.5 border-t border-line px-5 py-3 text-ink transition-colors hover:bg-panel hover:text-ink"
    >
      <span className="flex items-center justify-between font-medium">
        <span className="truncate">{worst.page.title} status</span>
        <LuChevronRight aria-hidden className="size-3.5 shrink-0 text-subtle" />
      </span>
      <span className="text-xs">
        <OverallStatusLabel status={worst.snapshot.overall} />
      </span>
    </Link>
  );
}
