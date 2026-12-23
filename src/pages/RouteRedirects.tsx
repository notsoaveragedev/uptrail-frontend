import { Navigate, useLocation } from "react-router";
import { lastOrg } from "@/lib/currentOrg";
import { paths, withoutLegacyPrefix } from "@/lib/paths";

export function DashboardRedirect() {
  const org = lastOrg();
  return <Navigate to={org ? paths.overview(org.slug) : "/onboarding"} replace />;
}

export function LegacyOrgRedirect() {
  const { pathname, search, hash } = useLocation();
  return <Navigate to={{ pathname: withoutLegacyPrefix(pathname), search, hash }} replace />;
}
