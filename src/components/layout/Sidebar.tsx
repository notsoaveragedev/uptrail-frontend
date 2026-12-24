import { Link, useParams } from "react-router";
import { Logo } from "@/components/Logo";
import { paths } from "@/lib/paths";
import { OrgSwitcher } from "./OrgSwitcher";
import { ProjectSelect } from "./ProjectSelect";
import { SidebarNav } from "./SidebarNav";
import { StatusPageCard } from "./StatusPageCard";
import { UserMenu } from "./UserMenu";

type SidebarProps = {
  onNavigate?: () => void;
  onShowShortcuts: () => void;
};

export function Sidebar({ onNavigate, onShowShortcuts }: SidebarProps) {
  const { orgSlug = "" } = useParams();

  return (
    <div className="flex h-full flex-col bg-canvas">
      <div className="flex h-14 shrink-0 items-center border-b border-line px-5">
        <Link to={paths.overview(orgSlug)} onClick={onNavigate} aria-label="Uptrail overview" className="rounded-md">
          <Logo />
        </Link>
      </div>
      <div className="flex flex-col gap-2 border-b border-line p-3">
        <OrgSwitcher />
        <ProjectSelect />
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <SidebarNav onNavigate={onNavigate} />
      </div>
      <StatusPageCard orgSlug={orgSlug} />
      <div className="border-t border-line p-2">
        <UserMenu onShowShortcuts={onShowShortcuts} />
      </div>
    </div>
  );
}
