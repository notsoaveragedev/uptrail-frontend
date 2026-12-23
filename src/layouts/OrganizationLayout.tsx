import { Outlet, useParams } from "react-router";
import { isKnownOrganization } from "@/lib/currentOrg";
import { NotFoundPage } from "@/pages/NotFoundPage";

export function OrganizationLayout() {
  const { orgSlug = "" } = useParams();
  return isKnownOrganization(orgSlug) ? <Outlet /> : <NotFoundPage />;
}
