import { fetchPayments } from "../../store/thunks/payments.thunks.js";
import useReduxQuery from "../../hooks/useReduxQuery.js";
import { formatCurrency } from "../../lib/admin.js";
import { AdminPageHeader, DataTable, StatusBadge } from "../../components/common/admin/index.js";

const columns = [
  { key: "client", label: "Client", render: payment => <div><p className="font-semibold text-slate-900">{payment.clientId?.name || "—"}</p><p className="mt-1 text-xs text-slate-500">{payment.clientId?.email}</p></div> },
  { key: "projectRef", label: "Reference" },
  { key: "label", label: "Milestone" },
  { key: "amount", label: "Amount", render: payment => formatCurrency(payment.amount) },
  { key: "status", label: "Status", render: payment => <StatusBadge tone={payment.status === "paid" ? "success" : "warning"}>{payment.status?.replaceAll("_", " ")}</StatusBadge> },
  { key: "razorpayPaymentId", label: "Gateway payment ID", className: "font-mono text-xs" },
];

export default function PaymentsPage() {
  const query = useReduxQuery("payments", fetchPayments);
  return <>
    <AdminPageHeader title="Payments" description="Review backend-verified payment records and milestones." />
    <DataTable caption="Project payments" columns={columns} rows={query.data?.payments || []} loading={query.loading} error={query.error} onRetry={query.reload}
      emptyTitle="No payments yet" emptyDescription="Project payment records will appear here after a payment link is created." />
  </>;
}
