import type { PageWithSnapshot } from "@/hooks/useStatusSnapshots";
import { plural } from "@/lib/format";

export function StatusPagesSummary({ rows }: { rows: PageWithSnapshot[] }) {
  const published = rows.filter(({ page }) => page.published);
  const troubled = published.filter(({ snapshot }) => !["operational", "paused"].includes(snapshot.overall));
  const names = troubled.map(({ page }) => page.title).join(" and ");

  return (
    <p>
      {plural(published.length, "published page")}.{" "}
      {troubled.length > 0
        ? `Visitors to ${names} see a problem right now.`
        : published.length > 0 && "Visitors see everything working."}
    </p>
  );
}
