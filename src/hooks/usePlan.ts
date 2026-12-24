import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { billingQuery } from "@/api/billing";
import { PLAN_LIMITS } from "@/lib/plans";

export function usePlan() {
  const { orgSlug = "" } = useParams();
  const { data: billing } = useQuery(billingQuery(orgSlug));
  return { plan: billing?.plan, limits: billing && PLAN_LIMITS[billing.plan] };
}
