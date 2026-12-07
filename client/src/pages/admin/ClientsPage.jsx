import { useState } from "react";
import { fetchClients, createRequirementInvite, exportClients } from "../../store/thunks/clients.thunks.js";
import { Link } from "react-router-dom";
import { Plus, Download } from "lucide-react";
import { formatDate } from "../../lib/admin.js";
import useReduxQuery from "../../hooks/useReduxQuery.js";
import useReduxAction from "../../hooks/useReduxAction.js";
import { AdminPageHeader, AdminCard, AdminButton, FormField, CheckboxField, FormActions, Alert, DataTable, StatusBadge } from "../../components/common/admin/index.js";
import PrivateLink from "../../components/common/admin/PrivateLink.jsx";
import SearchInput from "../../components/common/admin/SearchInput.jsx";
import Pagination from "../../components/common/admin/Pagination.jsx";

const initialForm = { name: "", email: "", businessName: "", projectType: "Custom Web Project", sendEmail: true };
const columns = [
  { key: "name", label: "Client", render: client => <div><p className="font-bold text-slate-900">{client.name}</p><p className="mt-1 text-xs text-slate-500">{client.businessName || client.email}</p></div> },
  { key: "projectRef", label: "Project reference", className: "font-mono text-xs" },
  { key: "status", label: "Status", render: client => <StatusBadge tone="info">{client.status?.replaceAll("_", " ")}</StatusBadge> },
  { key: "projectType", label: "Project" },
  { key: "updatedAt", label: "Updated", render: client => formatDate(client.lastActivityAt || client.updatedAt) },
  { key: "actions", label: "Details", render: client => <Link to={`/admin/clients/${client._id}`} className="font-semibold text-blue-700 hover:underline" aria-label={`Open ${client.name}`}>Open →</Link> },
];

export default function ClientsPage() {
  const query = useReduxQuery("clients", fetchClients);
  const action = useReduxAction("clients", createRequirementInvite);
  const exportAction = useReduxAction("clients", exportClients);
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [link, setLink] = useState("");
  const [delivery, setDelivery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const clients = (query.data?.clients || []).filter(client => [client.name, client.email, client.businessName, client.projectRef].filter(Boolean).join(" ").toLowerCase().includes(search.toLowerCase()));
  const currentPage = Math.min(page, Math.max(1, Math.ceil(clients.length / 10)));

  async function create(event) {
    event.preventDefault();
    const result = await action.execute(form);
    if (result.ok) {
      setLink(result.data.link);
      setDelivery(result.data.emailStatus === 'accepted' ? 'Email accepted by the provider.' : ['failed', 'not_configured'].includes(result.data.emailStatus) ? 'Link created, but email was not sent. Connect Gmail or copy and share the link manually.' : 'Private link created.');
      setForm(initialForm);
      setShowForm(false);
      query.reload();
    }
  }

  async function exportCsv() {
    const result = await exportAction.execute();
    if (result.ok) {
      const url = URL.createObjectURL(new Blob([result.data], { type: "text/csv;charset=utf-8" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "anukode-clients.csv";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }

  return <>
    <AdminPageHeader title="Clients" description="Manage enquiries, onboarding and active client projects." action={<>
      <AdminButton variant="secondary" loading={exportAction.loading} onClick={exportCsv}><Download size={16} />Export CSV</AdminButton>
      <AdminButton onClick={() => { action.clearError(); setShowForm(true); }} disabled={action.loading}><Plus size={16} />New onboarding</AdminButton>
    </>} />
    <Alert className="mb-5">{exportAction.error}</Alert>
    {delivery && <p role="status" className="mb-5 rounded-xl bg-blue-50 p-4 text-sm text-blue-900">{delivery}</p>}
    {showForm && <AdminCard title="New client onboarding" description="Create a private requirement link for this client." className="mb-6">
      <form onSubmit={create} className="grid gap-5 md:grid-cols-2">
        <fieldset disabled={action.loading} className="contents">
          {[
            { name: "name", label: "Client name", required: true },
            { name: "email", label: "Email address", type: "email", required: true },
            { name: "businessName", label: "Business / brand" },
            { name: "projectType", label: "Project type" },
          ].map(field => <FormField key={field.name} {...field} value={form[field.name]} onChange={event => setForm(previous => ({ ...previous, [field.name]: event.target.value }))} />)}
          <CheckboxField label="Email the requirement link now" checked={form.sendEmail} onChange={event => setForm(previous => ({ ...previous, sendEmail: event.target.checked }))} className="md:col-span-2" />
        </fieldset>
        <div className="md:col-span-2"><Alert>{action.error}</Alert></div>
        <FormActions label="Create private link" loading={action.loading} onCancel={() => { setShowForm(false); setForm(initialForm); }} />
      </form>
    </AdminCard>}
    {link && <div className="mb-6"><PrivateLink key={link} link={link} title="Requirement link created" /></div>}
    <div className="mb-4"><SearchInput value={search} onChange={value => { setSearch(value); setPage(1); }} placeholder="Search clients…" /></div>
    <DataTable caption="Clients" columns={columns} rows={clients.slice((currentPage - 1) * 10, currentPage * 10)} loading={query.loading} error={query.error} onRetry={query.reload}
      emptyTitle={search ? "No matching clients" : "No clients yet"} emptyDescription={search ? "Try another name, email or reference." : "Create your first onboarding invitation to get started."} />
    <Pagination page={currentPage} total={clients.length} onChange={setPage} />
  </>;
}
