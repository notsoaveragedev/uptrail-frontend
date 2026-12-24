import { useQuery } from "@tanstack/react-query";
import { Button } from "antd";
import { LuDownload } from "react-icons/lu";
import { useParams } from "react-router";
import { invoicesQuery } from "@/api/billing";
import { RowsSkeleton } from "@/components/settings/RowsSkeleton";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useToast } from "@/hooks/useToast";
import { formatCents, INVOICE_STATUS, invoicesCsv, sortInvoices } from "@/lib/billing";
import { downloadBlob } from "@/lib/download";
import { formatLongDate, plural } from "@/lib/format";
import { TONE_TEXT } from "@/lib/status";
import type { Invoice } from "@/types/billing";
import { InvoicesTable } from "./InvoicesTable";

export function InvoicesSection() {
  const { orgSlug = "" } = useParams();
  const toast = useToast();
  const isPhone = useMediaQuery("(max-width: 767px)");
  const { data } = useQuery(invoicesQuery(orgSlug));
  const invoices = data && sortInvoices(data);

  function exportCsv(items: Invoice[]) {
    downloadBlob(new Blob([invoicesCsv(items)], { type: "text/csv" }), `uptrail-invoices-${orgSlug}.csv`);
    toast.success("Invoices exported", plural(items.length, "invoice"));
  }

  return (
    <section aria-label="Invoices">
      <div className="flex h-13 items-center justify-between gap-3 border-b border-line px-4 md:px-5">
        <h3 className="font-medium text-ink">Invoices</h3>
        {invoices && invoices.length > 0 && (
          <Button size="small" icon={<LuDownload />} onClick={() => exportCsv(invoices)}>
            Export CSV
          </Button>
        )}
      </div>
      {!invoices ? (
        <RowsSkeleton rows={6} rowClassName="h-11" />
      ) : invoices.length === 0 ? (
        <p className="px-4 py-6 text-muted md:px-5">No invoices yet. They appear here after your first payment.</p>
      ) : isPhone ? (
        <InvoicesList invoices={invoices} />
      ) : (
        <InvoicesTable invoices={invoices} />
      )}
    </section>
  );
}

function InvoicesList({ invoices }: { invoices: Invoice[] }) {
  return (
    <ul className="divide-y divide-line">
      {invoices.map((invoice) => {
        const status = INVOICE_STATUS[invoice.status];
        return (
          <li key={invoice.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-y-0.5 px-4 py-3">
            <span className="text-ink">{formatLongDate(invoice.issuedAt)}</span>
            <span className="text-right text-ink">{formatCents(invoice.amountCents)}</span>
            <span className="font-mono text-xs text-muted">{invoice.number}</span>
            <span className={`text-right text-xs ${TONE_TEXT[status.tone]}`}>{status.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
