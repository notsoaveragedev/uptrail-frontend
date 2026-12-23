import { Button, Dropdown } from "antd";
import { LuDownload, LuPlus, LuUpload } from "react-icons/lu";
import { useNavigate, useParams } from "react-router";
import { MetaList } from "@/components/ui/MetaList";
import { PageHeader } from "@/components/ui/PageHeader";
import { useToast } from "@/hooks/useToast";
import { downloadBlob } from "@/lib/download";
import { toCsv, toJson } from "@/lib/monitorList";
import { paths } from "@/lib/paths";
import type { Monitor } from "@/types/monitor";

type MonitorsHeaderProps = {
  monitors: Monitor[];
  visible: Monitor[];
};

export function MonitorsHeader({ monitors, visible }: MonitorsHeaderProps) {
  const navigate = useNavigate();
  const toast = useToast();
  const { orgSlug = "" } = useParams();
  const projectCount = new Set(monitors.map((monitor) => monitor.project)).size;

  function exportAs(format: string) {
    const isCsv = format === "csv";
    const content = isCsv ? toCsv(visible) : toJson(visible);
    downloadBlob(new Blob([content], { type: isCsv ? "text/csv" : "application/json" }), `uptrail-monitors.${format}`);
    toast.success("Export ready", `${visible.length} monitors exported as ${format.toUpperCase()}.`);
  }

  return (
    <PageHeader
      title="Monitors"
      meta={
        <MetaList>
          <span>
            <span className="font-mono text-ink">{monitors.length}</span> monitors
          </span>
          <span>
            <span className="font-mono text-ink">{projectCount}</span> projects
          </span>
        </MetaList>
      }
      actions={
        <>
          <Button icon={<LuUpload />} onClick={() => navigate(paths.monitorImport(orgSlug))}>
            Import
          </Button>
          <Dropdown
            trigger={["click"]}
            menu={{
              items: [
                { key: "csv", label: "Export as CSV" },
                { key: "json", label: "Export as JSON" },
              ],
              onClick: ({ key }) => exportAs(key),
            }}
          >
            <Button icon={<LuDownload />}>Export</Button>
          </Dropdown>
          <Button type="primary" icon={<LuPlus />} onClick={() => navigate(paths.monitorNew(orgSlug))}>
            New monitor
          </Button>
        </>
      }
    />
  );
}
