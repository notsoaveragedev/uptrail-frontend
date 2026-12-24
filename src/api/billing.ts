import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { nextRenewalAt } from "@/lib/billing";
import { findOrganization } from "@/lib/currentOrg";
import { fakeRequest } from "@/lib/fakeRequest";
import { PRO_PRICE_CENTS } from "@/lib/plans";
import { BILLING_BY_ORG, fallbackBilling, INVOICES_BY_ORG } from "@/mocks/billing";
import { memberStore } from "@/mocks/orgStores";
import type { BillingCycle, Invoice, OrgBilling, PaymentMethod } from "@/types/billing";

const billingByOrg = { ...BILLING_BY_ORG };
const invoicesByOrg = { ...INVOICES_BY_ORG };

function billingKey(orgSlug: string) {
  return ["billing", orgSlug] as const;
}

function invoicesKey(orgSlug: string) {
  return ["billing", orgSlug, "invoices"] as const;
}

function readBilling(orgSlug: string) {
  const { id } = findOrganization(orgSlug);
  billingByOrg[id] ??= fallbackBilling();
  const billing = billingByOrg[id];
  return { ...billing, usage: { ...billing.usage, members: memberStore(orgSlug).list().length } };
}

function writeBilling(orgSlug: string, changes: Partial<OrgBilling>) {
  billingByOrg[findOrganization(orgSlug).id] = { ...readBilling(orgSlug), ...changes };
  return readBilling(orgSlug);
}

export function billingQuery(orgSlug: string) {
  return queryOptions({
    queryKey: billingKey(orgSlug),
    queryFn: async () => {
      await fakeRequest(350);
      return readBilling(orgSlug);
    },
  });
}

export function invoicesQuery(orgSlug: string) {
  return queryOptions({
    queryKey: invoicesKey(orgSlug),
    queryFn: async () => {
      await fakeRequest(450);
      return invoicesByOrg[findOrganization(orgSlug).id] ?? [];
    },
  });
}

export function useSaveBilling(orgSlug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (changes: Partial<OrgBilling>) => {
      await fakeRequest(700);
      return writeBilling(orgSlug, changes);
    },
    onSuccess: (billing) => queryClient.setQueryData(billingKey(orgSlug), billing),
  });
}

export function useUpgradePlan(orgSlug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ cycle, paymentMethod }: { cycle: BillingCycle; paymentMethod: PaymentMethod }) => {
      await fakeRequest(1400);
      const issuedAt = Date.now();
      const renewsAt = nextRenewalAt(cycle);
      const invoice: Invoice = {
        id: `inv_${issuedAt}`,
        number: `INV-${new Date(issuedAt).getFullYear()}-1002`,
        issuedAt,
        periodStart: issuedAt,
        periodEnd: renewsAt,
        amountCents: PRO_PRICE_CENTS[cycle],
        status: "paid",
      };
      const orgId = findOrganization(orgSlug).id;
      invoicesByOrg[orgId] = [invoice, ...(invoicesByOrg[orgId] ?? [])];
      const billing = writeBilling(orgSlug, { plan: "pro", cycle, status: "active", renewsAt, paymentMethod });
      return { billing, invoice };
    },
    onSuccess: ({ billing }) => {
      queryClient.setQueryData(billingKey(orgSlug), billing);
      queryClient.invalidateQueries({ queryKey: invoicesKey(orgSlug) });
    },
  });
}
