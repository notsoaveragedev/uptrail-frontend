import { Link, useParams } from "react-router";
import { MonitorTiles } from "@/components/monitors/MonitorTiles";
import { Card } from "@/components/ui/Card";
import { paths } from "@/lib/paths";
import { worstFirst } from "@/lib/projects";
import type { Monitor } from "@/types/monitor";

const MAX_TILES = 24;

type MonitorWallProps = { monitors: Monitor[]; projectSlug: string };

export function MonitorWall({ monitors, projectSlug }: MonitorWallProps) {
  const { orgSlug = "" } = useParams();
  const visible = monitors.toSorted(worstFirst).slice(0, MAX_TILES);

  return (
    <Card
      title="Every monitor"
      meta={visible.length < monitors.length ? `${visible.length} of ${monitors.length}` : monitors.length}
      extra={<Link to={paths.project(orgSlug, projectSlug, "monitors")}>Manage monitors</Link>}
      className="overflow-hidden"
    >
      <div className="border-t border-line">
        <MonitorTiles monitors={visible} />
      </div>
    </Card>
  );
}
