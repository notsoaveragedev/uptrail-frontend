import { planLedger } from "@/lib/billing";
import type { OrgBilling } from "@/types/billing";

export function PlanLedger({ billing }: { billing: OrgBilling }) {
  const rows = planLedger(billing);
  const isPro = billing.plan === "pro";

  return (
    <>
      <table className="w-full table-fixed border-collapse text-left max-md:hidden">
        <caption className="sr-only">What you use against each plan's limits</caption>
        <thead>
          <tr className="border-b border-line bg-panel text-xs">
            {["Limit", "You use", planHeading("Pro", isPro), planHeading("Free", !isPro)].map((heading) => (
              <th key={heading} scope="col" className="px-5 py-2.5 font-medium text-muted">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row" className="px-5 py-3 font-normal text-ink">
                {row.label}
              </th>
              <td className="px-5 py-3 text-ink">{row.used ?? <span className="text-subtle">—</span>}</td>
              <td className={`px-5 py-3 ${isPro ? "text-ink" : "text-muted"}`}>{row.pro}</td>
              <td className={`px-5 py-3 ${isPro ? "text-muted" : "text-ink"}`}>
                {row.free}
                {row.loss && <span className="ml-3 text-degraded">{row.loss}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="divide-y divide-line md:hidden">
        {rows.map((row) => (
          <li key={row.label} className="flex flex-col gap-0.5 px-4 py-3">
            <span className="flex justify-between gap-3 text-ink">
              {row.label}
              {row.used && <span>{row.used} used</span>}
            </span>
            <span className="text-xs text-muted">
              Pro {row.pro}, Free {row.free}
              {row.loss && <span className="text-degraded"> ({row.loss})</span>}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function planHeading(name: string, isCurrent: boolean) {
  return isCurrent ? `${name}, your plan` : name;
}
