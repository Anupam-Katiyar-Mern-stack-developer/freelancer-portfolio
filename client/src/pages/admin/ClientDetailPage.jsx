import { useEffect, useState } from "react";
import { createRequirementLink, exportRequirements } from "../../store/thunks/workflow.thunks.js";
import { fetchClient, createPaymentLink, createTestimonialLink } from "../../store/thunks/clients.thunks.js";
import { Link, useParams } from "react-router-dom";
import { formatCurrency, formatDate } from "../../lib/admin.js";
import useReduxQuery from "../../hooks/useReduxQuery.js";
import useReduxAction from "../../hooks/useReduxAction.js";
import { AdminPageHeader, AdminCard, AdminButton, FormField, FormActions, Alert, DataTable, EmptyState, LoadingState, StatusBadge } from "../../components/common/admin/index.js";
import PrivateLink from "../../components/common/admin/PrivateLink.jsx";

const paymentColumns = [
  { key: "label", label: "Milestone" },
  { key: "amount", label: "Amount", render: payment => formatCurrency(payment.amount) },
  { key: "status", label: "Status", render: payment => <StatusBadge tone={payment.status === "paid" ? "success" : "warning"}>{payment.status?.replaceAll("_", " ")}</StatusBadge> },
  { key: "createdAt", label: "Created", render: payment => formatDate(payment.createdAt) },
];

export default function ClientDetailPage() {
  const { id } = useParams();
  const query = useReduxQuery("clients", fetchClient, id);
  const paymentAction = useReduxAction("clients", createPaymentLink);
  const testimonialAction = useReduxAction("clients", createTestimonialLink);
  const requirementAction = useReduxAction("workflow", createRequirementLink);
  const exportAction = useReduxAction("workflow", exportRequirements);
  const busy = paymentAction.loading || testimonialAction.loading || requirementAction.loading;
  const [amount, setAmount] = useState("");
  const [label, setLabel] = useState("Project Booking");
  const [link, setLink] = useState("");
  const [delivery, setDelivery] = useState("");
  useEffect(() => { const timer = setInterval(() => { if (document.visibilityState === 'visible') query.reload(); }, 15000); return () => clearInterval(timer); }, [query.reload]);

  function showResult(data) {
    setLink(data.link);
    setDelivery(data.emailStatus === 'accepted' ? 'Email accepted by the mail provider.' : data.emailStatus === 'failed' ? 'Link created, but email failed. Copy and share the link manually.' : data.emailStatus === 'not_configured' ? 'Link created. Configure Gmail or copy and share it manually.' : 'Private link created.');
  }
  async function sendRequirements() {
    const result = await requirementAction.execute({ id, data: { sendEmail: true } });
    if (result.ok) { showResult(result.data); query.reload(); }
  }
  async function downloadSheet() {
    const result = await exportAction.execute(id);
    if (!result.ok) return;
    const url = URL.createObjectURL(new Blob([result.data], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'requirements.csv'; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function createPayment(event) {
    event.preventDefault();
    const result = await paymentAction.execute({ id, data: { amount: Number(amount), label, sendEmail: true } });
    if (result.ok) { showResult(result.data); setAmount(""); query.reload(); }
  }

  async function requestTestimonial() {
    const result = await testimonialAction.execute({ id, data: { sendEmail: true } });
    if (result.ok) showResult(result.data);
  }

  if (query.loading && !query.data) return <LoadingState />;
  if (query.error) return <Alert action={<AdminButton variant="ghost" onClick={query.reload}>Retry</AdminButton>}>{query.error}</Alert>;
  if (!query.data?.client) return <EmptyState title="Client not found" action={<Link to="/admin/clients">Back to clients</Link>} />;
  const { client, payments = [] } = query.data;
  const requirements = Object.entries(client.requirements || {}).filter(([key]) => key !== "consent");

  return <>
    <Link to="/admin/clients" className="mb-5 inline-block text-sm font-semibold text-blue-700 hover:underline">← Back to clients</Link>
    <AdminPageHeader title={client.name} description={`${client.projectRef} · ${client.businessName || client.email}`} />
    <div className="mb-6 flex flex-wrap gap-4 text-sm"><StatusBadge tone="info">{client.status?.replaceAll('_', ' ')}</StatusBadge>{query.data.leadId && <Link className="text-blue-700" to={'/admin/leads/' + query.data.leadId}>Open pitch & conversation →</Link>}</div>
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="grid min-w-0 gap-6">
        <AdminCard title="Requirement sheet">
          <div className="mb-4"><AdminButton variant="secondary" loading={exportAction.loading} disabled={!requirements.length} onClick={downloadSheet}>Download requirement CSV</AdminButton><Alert>{exportAction.error}</Alert></div>
          {!requirements.length ? <EmptyState title="No requirements submitted" description="The client's requirement submission will appear here." />
            : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-slate-200"><th className="p-3">Requirement</th><th className="p-3">Client response</th></tr></thead><tbody>{requirements.map(([key, value]) => <tr key={key} className="border-b border-slate-100 align-top"><th className="w-1/3 p-3 font-medium capitalize text-slate-500">{key.replace(/([A-Z])/g, " $1")}</th><td className="whitespace-pre-wrap break-words p-3 text-slate-800">{typeof value === "object" ? JSON.stringify(value) : String(value || "—")}</td></tr>)}</tbody></table></div>}
        </AdminCard>
        <div><h2 className="mb-4 text-lg font-bold text-slate-900">Payments</h2><DataTable caption="Client payments" columns={paymentColumns} rows={payments} emptyTitle="No payment links yet" /></div>
      </div>
      <aside className="space-y-5">
        <Alert>{paymentAction.error || testimonialAction.error || requirementAction.error}</Alert>
        {delivery && <p role="status" className="rounded-xl bg-blue-50 p-4 text-sm text-blue-900">{delivery}</p>}
        <AdminCard title="Client onboarding" description="Create a private form link valid for 14 days. A new link replaces the previous unused link."><AdminButton variant="secondary" loading={busy} onClick={sendRequirements}>Create & email requirements link</AdminButton></AdminCard>
        <AdminCard title="Create payment link">
          <form onSubmit={createPayment} className="space-y-4">
            <FormField label="Milestone label" required value={label} disabled={busy} onChange={event => setLabel(event.target.value)} />
            <FormField label="Amount (INR)" type="number" min="1" step="0.01" required value={amount} disabled={busy} onChange={event => setAmount(event.target.value)} />
            <FormActions label="Create & email link" loading={busy} />
          </form>
        </AdminCard>
        <AdminCard title="Project completion" description="Request feedback after the agreed work is complete.">
          <AdminButton variant="secondary" className="w-full" onClick={requestTestimonial} loading={busy}>Send testimonial request</AdminButton>
        </AdminCard>
        {link && <PrivateLink key={link} link={link} />}
      </aside>
    </div>
  </>;
}
