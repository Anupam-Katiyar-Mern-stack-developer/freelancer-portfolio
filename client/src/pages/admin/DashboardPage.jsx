import { useState } from "react";
import { fetchDashboard } from "../../store/thunks/dashboard.thunks.js";
import { Link } from "react-router-dom";
import { ArrowDownLeft, ArrowUpRight, CalendarDays, ChevronRight, CircleDollarSign, FolderKanban, Layers3, Mail, MessageSquare, Plus, RefreshCw, Sparkles, Users } from "lucide-react";
import useReduxQuery from "../../hooks/useReduxQuery.js";
import { formatCurrency, formatDate } from "../../lib/admin.js";
import { AdminButton, AdminCard, Alert, EmptyState, LoadingState } from "../../components/common/admin/index.js";
import TrendChart from "../../components/common/admin/charts/TrendChart.jsx";
import PipelineChart from "../../components/common/admin/charts/PipelineChart.jsx";

const contentColors = ["bg-blue-500", "bg-violet-400", "bg-emerald-400", "bg-amber-400"];
const compactNumber = value => new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(value);
const compactCurrency = value => `₹${compactNumber(value)}`;

function getName() {
  try {
    const name = JSON.parse(sessionStorage.getItem("anukode_admin"))?.name;
    return typeof name === "string" ? name.split(" ")[0] : "there";
  } catch { return "there"; }
}

function MetricCard({ label, value, description, icon: Icon, color }) {
  return <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-100">
    <div className="mb-5 flex items-center justify-between"><span className={`grid h-10 w-10 place-items-center rounded-xl ${color}`}><Icon size={19} aria-hidden="true" /></span><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">All time</span></div>
    <p className="text-sm font-medium text-slate-500">{label}</p>
    <p className="mt-1 text-3xl font-black tracking-tight text-slate-900">{value}</p>
    <p className="mt-3 text-xs text-slate-400">{description}</p>
  </div>;
}

export default function DashboardPage() {
  const [months, setMonths] = useState(6);
  const [metric, setMetric] = useState("revenue");
  const query = useReduxQuery("dashboard", fetchDashboard, { months });
  const data = query.data;
  const stats = data?.stats;
  const total = (data?.trend || []).reduce((sum, item) => sum + item[metric], 0);
  const date = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date());

  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="mb-2 text-[10px] font-bold uppercase tracking-[.22em] text-blue-600">WORKSPACE / OVERVIEW</p><h1 className="text-3xl font-black tracking-tight text-slate-900">Studio overview<span className="text-blue-600">.</span></h1><p className="mt-2 text-sm text-slate-500">The numbers behind your work. The space to plan what’s next.</p></div>
      <div className="flex items-center gap-3"><span className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-500 sm:flex"><CalendarDays size={14} />{date}</span><AdminButton variant="secondary" onClick={query.reload} loading={query.loading} aria-label="Refresh dashboard"><RefreshCw size={15} /></AdminButton></div>
    </div>

    <div className="relative overflow-hidden rounded-2xl bg-[#101e3b] p-6 text-white sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-10 h-80 w-80 rounded-full border-[40px] border-white/[.035]" />
      <div aria-hidden="true" className="pointer-events-none absolute right-20 -bottom-32 h-72 w-72 rounded-full border-[35px] border-blue-400/[.07]" />
      <div className="relative flex flex-wrap items-center justify-between gap-6">
        <div><span className="mb-3 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-blue-300"><Sparkles size={13} />Your studio, in focus</span><h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Welcome back, {getName()}.</h2><p className="mt-3 max-w-lg text-sm leading-6 text-slate-400">Great work starts with a clear picture. Here’s how your portfolio and client pipeline are coming together.</p></div>
        <Link to="/admin/projects" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"><Plus size={16} />Manage projects<ArrowUpRight size={15} /></Link>
      </div>
    </div>

    {query.error && <Alert action={<AdminButton variant="ghost" onClick={query.reload}>Retry</AdminButton>}>{query.error}</Alert>}
    {query.loading && !data && <LoadingState label="Loading dashboard analytics…" />}

    {data && <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total revenue" value={formatCurrency(stats.revenue)} description="Verified payments received" icon={CircleDollarSign} color="bg-emerald-50 text-emerald-600" />
        <MetricCard label="Contact enquiries" value={compactNumber(stats.enquiries)} description="Conversations started through your site" icon={MessageSquare} color="bg-blue-50 text-blue-600" />
        <MetricCard label="Active clients" value={compactNumber(stats.activeClients)} description={`${stats.clients} clients across your pipeline`} icon={Users} color="bg-violet-50 text-violet-600" />
        <MetricCard label="Published projects" value={compactNumber(stats.publishedProjects)} description="Work available in your public portfolio" icon={FolderKanban} color="bg-amber-50 text-amber-600" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <AdminCard className="min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><h2 className="font-bold text-slate-900">Business activity</h2><p className="mt-1 text-xs text-slate-400">A monthly view of revenue and new enquiries</p></div>
            <select value={months} onChange={event => setMonths(Number(event.target.value))} disabled={query.loading} aria-label="Chart time range" className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600"><option value={6}>Last 6 months</option><option value={12}>Last 12 months</option></select>
          </div>
          <div className="my-6 flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-2xl font-black tracking-tight text-slate-900">{metric === "revenue" ? formatCurrency(total) : compactNumber(total)}</p><p className="mt-1 text-xs text-slate-400">{metric === "revenue" ? "Revenue received" : "Enquiries received"} in this period</p></div>
            <div className="flex rounded-lg bg-slate-100 p-1" role="group" aria-label="Chart metric">{["revenue", "enquiries"].map(option => <button key={option} type="button" aria-pressed={metric === option} onClick={() => setMetric(option)} className={`rounded-md px-3 py-2 text-xs font-semibold capitalize transition ${metric === option ? "bg-white text-slate-800 shadow-sm" : "text-slate-400 hover:text-slate-600"}`}>{option}</button>)}</div>
          </div>
          <div aria-busy={query.loading} className={query.loading ? "opacity-50" : ""}>
            <TrendChart data={data.trend} metric={metric} formatValue={metric === "revenue" ? compactCurrency : compactNumber} />
          </div>
        </AdminCard>
        <AdminCard title="Client pipeline" description="All clients, grouped by their current stage."><PipelineChart data={data.pipeline} /></AdminCard>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <AdminCard title="Recent enquiries" description="Your latest conversations, ready for a follow-up." action={<span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">Latest 5</span>} className="min-w-0">
          {!data.enquiries.length ? <EmptyState title="Your next conversation starts here" description="New contact form enquiries will appear here as they arrive." /> : <div className="overflow-x-auto"><table className="w-full min-w-[490px] text-left text-sm"><caption className="sr-only">Recent contact enquiries</caption><thead className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400"><tr><th scope="col" className="pb-3 font-medium">Contact</th><th scope="col" className="pb-3 font-medium">Project</th><th scope="col" className="pb-3 font-medium">Received</th><th scope="col" className="pb-3 text-right font-medium">Reply</th></tr></thead><tbody>{data.enquiries.map(contact => <tr key={contact._id} className="border-b border-slate-50 last:border-0">
            <td className="py-4 pr-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-xs font-bold text-blue-600">{contact.name.slice(0, 1).toUpperCase()}</span><div><p className="font-semibold text-slate-800">{contact.name}</p><p className="mt-1 text-[11px] text-slate-400">{contact.businessName || contact.email}</p></div></div></td>
            <td className="py-4 pr-4 text-xs text-slate-500">{contact.projectType || "General enquiry"}</td><td className="py-4 text-xs text-slate-400">{formatDate(contact.createdAt)}</td><td className="py-4 text-right"><a href={`mailto:${encodeURIComponent(contact.email)}`} aria-label={`Reply to ${contact.name}`} className="inline-flex rounded-lg border border-slate-200 p-2 text-slate-400 transition hover:border-blue-200 hover:text-blue-600"><ArrowUpRight size={15} /></a></td>
          </tr>)}</tbody></table></div>}
        </AdminCard>
        <AdminCard title="Portfolio health" description="Published content across your website.">
          <div className="space-y-5">{data.content.map((item, index) => <div key={item.label}>
            <div className="mb-2 flex items-center justify-between text-xs"><span className="font-semibold text-slate-600">{item.label}</span><span className="text-slate-400"><strong className="font-bold text-slate-800">{item.published}</strong> / {item.total}</span></div>
            <div role="progressbar" aria-label={`${item.label} published`} aria-valuenow={item.published} aria-valuemin={0} aria-valuemax={Math.max(item.total, 1)} className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${contentColors[index]}`} style={{ width: `${item.total ? item.published / item.total * 100 : 0}%` }} /></div>
          </div>)}</div>
          <Link to="/admin/testimonials" className="mt-6 flex items-center justify-between rounded-xl bg-amber-50 p-3 text-xs font-semibold text-amber-800"><span>{stats.pendingTestimonials} reviews awaiting approval</span><ChevronRight size={14} /></Link>
        </AdminCard>
      </div>
    </>}

    <div className="grid gap-4 sm:grid-cols-3">{[
      { to: "/admin/projects", title: "Keep your work current", text: "Add your latest project", icon: Layers3 },
      { to: "/admin/services", title: "Make your offer clear", text: "Manage your services", icon: ArrowDownLeft },
      { to: "/admin/settings", title: "Make it yours", text: "Update site details", icon: Mail },
    ].map(({ to, title, text, icon: Icon }) => <Link key={to} to={to} className="group flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-4 transition hover:border-blue-200 hover:shadow-sm"><span className="rounded-xl bg-slate-50 p-2.5 text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600"><Icon size={18} /></span><div className="min-w-0 flex-1"><p className="text-xs font-bold text-slate-700">{title}</p><p className="mt-1 text-[11px] text-slate-400">{text}</p></div><ArrowUpRight size={15} className="text-slate-300 group-hover:text-blue-500" /></Link>)}</div>
  </div>;
}
