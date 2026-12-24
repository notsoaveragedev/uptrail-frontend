import { Button } from "antd";
import { LuPlus } from "react-icons/lu";
import { FacetFilter } from "@/components/monitors-list/FacetFilter";
import { Can } from "@/components/rbac/Can";
import { ListTabs } from "@/components/ui/ListTabs";
import { ToolbarDivider } from "@/components/ui/ToolbarDivider";
import { useApiKeyFilters } from "@/hooks/useApiKeyFilters";
import { apiKeyStatus } from "@/lib/apiKeys";
import { countBy } from "@/lib/list";
import type { ApiKey } from "@/types/apiKey";
import { useProjectOptions } from "@/hooks/useProject";
import { ResetFiltersButton } from "@/components/ui/ResetFiltersButton";
import { ToolbarSearch } from "@/components/ui/ToolbarSearch";

type ApiKeysToolbarProps = {
  keys: ApiKey[];
  now: number;
  onCreate: () => void;
};

export function ApiKeysToolbar({ keys, now, onCreate }: ApiKeysToolbarProps) {
  const projectOptions = useProjectOptions();
  const { tab, filters, hasFilters, setTab, setParam, clear } = useApiKeyFilters();
  const activeCount = keys.filter((key) => apiKeyStatus(key, now) === "active").length;
  const projectCounts = countBy(keys, (key) => key.projects ?? projectOptions.map((project) => project.value));
  const creatorCounts = countBy(keys, (key) => key.createdBy);

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
      <ListTabs
        label="Key status"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "active", label: "Active", count: activeCount },
          { value: "inactive", label: "Revoked & expired", count: keys.length - activeCount },
        ]}
      />
      <span className="max-sm:hidden">
        <ToolbarDivider />
      </span>
      <FacetFilter
        label="Project"
        selected={filters.projects}
        onChange={(values) => setParam("project", values)}
        options={projectOptions.map((project) => ({ ...project, count: projectCounts[project.value] }))}
      />
      <FacetFilter
        label="Created by"
        selected={filters.creators}
        onChange={(values) => setParam("creator", values)}
        options={Object.keys(creatorCounts).map((name) => ({ value: name, label: name, count: creatorCounts[name] }))}
      />
      <ResetFiltersButton isVisible={hasFilters} onClick={clear} />
      <ToolbarSearch
        label="Search API keys"
        placeholder="Search by name or prefix"
        value={filters.query}
        onChange={(value) => setParam("q", value)}
        className="ml-auto max-sm:w-full"
      />
      <Can permission="apikey:manage">
        <Button type="primary" icon={<LuPlus />} onClick={onCreate} className="max-sm:w-full">
          Create key
        </Button>
      </Can>
    </div>
  );
}
