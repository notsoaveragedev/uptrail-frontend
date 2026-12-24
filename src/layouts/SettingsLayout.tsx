import { useQuery } from "@tanstack/react-query";
import { Tabs } from "antd";
import { Navigate, Outlet, useLocation, useNavigate, useParams } from "react-router";
import { orgSettingsQuery } from "@/api/org";
import { MetaList } from "@/components/ui/MetaList";
import { PageHeader } from "@/components/ui/PageHeader";
import { useCurrentRole } from "@/hooks/usePermission";
import { usePlan } from "@/hooks/usePlan";
import { findOrganization } from "@/lib/currentOrg";
import { paths } from "@/lib/paths";
import { PLAN_NAMES } from "@/lib/plans";
import { SETTINGS_NAV } from "@/lib/settingsNav";

export function SettingsLayout() {
  const navigate = useNavigate();
  const { orgSlug = "" } = useParams();
  const { pathname } = useLocation();
  const { role, granted } = useCurrentRole();
  const { data: settings } = useQuery(orgSettingsQuery(orgSlug));
  const { plan } = usePlan();
  const activeTab = SETTINGS_NAV.find((item) => pathname.includes(`/settings/${item.key}`));

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Settings"
        meta={
          <MetaList>
            <span className="text-ink">{settings?.name ?? findOrganization(orgSlug).name}</span>
            {plan && <span>{PLAN_NAMES[plan]} plan</span>}
            <span>Your role is {role.name}</span>
          </MetaList>
        }
      />
      <Tabs
        activeKey={activeTab?.key}
        onChange={(key) => navigate(paths.settings(orgSlug, key))}
        items={SETTINGS_NAV.filter((item) => granted.has(item.permission)).map(({ key, label }) => ({ key, label }))}
        className="-mb-4"
      />
      <Outlet />
    </div>
  );
}

export function SettingsIndexRedirect() {
  const { orgSlug = "" } = useParams();
  const { granted } = useCurrentRole();
  const first = SETTINGS_NAV.find((item) => granted.has(item.permission));
  return <Navigate to={first ? paths.settings(orgSlug, first.key) : paths.overview(orgSlug)} replace />;
}
