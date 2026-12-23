import { LuFolder } from "react-icons/lu";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { useStoredState } from "@/hooks/useStoredState";
import { useProjectOptions } from "@/hooks/useProject";

const ALL_PROJECTS = { value: "all", label: "All projects" };

export function ProjectSelect() {
  const projectOptions = useProjectOptions();
  const [project, setProject] = useStoredState("uptrail:project", "all");

  return (
    <CustomSelect
      size="middle"
      aria-label="Project"
      value={project}
      onChange={setProject}
      options={[ALL_PROJECTS, ...projectOptions]}
      prefix={<LuFolder className="size-4 text-subtle" />}
    />
  );
}
