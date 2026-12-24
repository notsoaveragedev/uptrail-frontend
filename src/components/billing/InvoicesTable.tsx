import { Table, type TableColumnsType } from "antd";
import { formatCents, INVOICE_STATUS } from "@/lib/billing";
import { formatDay, formatLongDate } from "@/lib/format";
import { TONE_TEXT } from "@/lib/status";
import type { Invoice } from "@/types/billing";

const columns: TableColumnsType<Invoice> = [
  {
    title: "Invoice",
    key: "number",
    render: (_, invoice) => <span className="font-mono text-xs text-ink">{invoice.number}</span>,
  },
  { title: "Date", key: "date", render: (_, invoice) => formatLongDate(invoice.issuedAt) },
  {
    title: "Period",
    key: "period",
    render: (_, invoice) => (
      <span className="text-muted">
        {formatDay(invoice.periodStart)} to {formatDay(invoice.periodEnd)}
      </span>
    ),
  },
  {
    title: "Status",
    key: "status",
    render: (_, invoice) => {
      const status = INVOICE_STATUS[invoice.status];
      return <span className={TONE_TEXT[status.tone]}>{status.label}</span>;
    },
  },
  {
    title: "Amount",
    key: "amount",
    align: "right",
    render: (_, invoice) => <span className="text-ink tabular-nums">{formatCents(invoice.amountCents)}</span>,
  },
];

export function InvoicesTable({ invoices }: { invoices: Invoice[] }) {
  return (
    <Table
      rowKey="id"
      size="small"
      columns={columns}
      dataSource={invoices}
      tableLayout="fixed"
      pagination={{ pageSize: 6, showSizeChanger: false, hideOnSinglePage: true }}
      className="[&_.ant-table-pagination]:px-4 [&_td:first-child]:pl-5! [&_td:last-child]:pr-5! [&_th:first-child]:pl-5! [&_th:last-child]:pr-5!"
    />
  );
}
