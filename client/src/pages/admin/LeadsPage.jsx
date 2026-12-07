import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {Download,RefreshCw,Search} from 'lucide-react';
import * as thunks from '../../store/thunks/leads.thunks.js';
import {markManualPitch} from '../../store/thunks/workflow.thunks.js';
import useReduxQuery from '../../hooks/useReduxQuery.js';
import useReduxAction from '../../hooks/useReduxAction.js';
import {AdminPageHeader,AdminCard,AdminButton,FormField,CheckboxField,FormActions,Alert,DataTable,StatusBadge} from '../../components/common/admin/index.js';
import Pagination from '../../components/common/admin/Pagination.jsx';
import SearchInput from '../../components/common/admin/SearchInput.jsx';
import {formatDate} from '../../lib/admin.js';

const initialSearch={category:'restaurant',location:'',daily:false,useAI:false,screening:false};
const safeLink=value=>/^https?:\/\//i.test(value || '')?value:'';
export default function LeadsPage(){
 const query=useReduxQuery('leads',thunks.fetchLeads);
 const searchAction=useReduxAction('leads',thunks.searchLeads);
 const runAction=useReduxAction('leads',thunks.runLeadSearch);
 const scheduleAction=useReduxAction('leads',thunks.scheduleLeadSearch);
 const updateAction=useReduxAction('leads',thunks.updateLead);
 const convertAction=useReduxAction('leads',thunks.convertLead);
 const exportAction=useReduxAction('leads',thunks.exportLeads);
 const manualPitch=useReduxAction('workflow',markManualPitch);
 async function markPitched(id){const response=await manualPitch.execute(id);if(response.ok){setMessage('Lead marked as pitched manually.');query.reload();}}
 const [form,setForm]=useState(initialSearch);
 const [selected,setSelected]=useState(null);
 const [edit,setEdit]=useState({email:'',phone:'',notes:'',status:'new',name:''});
 const [message,setMessage]=useState('');
 const [clientId,setClientId]=useState(null);
 const [filter,setFilter]=useState('');
 const [status,setStatus]=useState('all');
 const [contactFilter,setContactFilter]=useState('all');
 const [page,setPage]=useState(1);
 const data=query.data || {};
 const items=(data.items || []).filter(item=>{
  const hasEmail=Boolean(item.email?.trim());
  const hasPhone=Boolean(item.phone?.trim());
  const matchesContact=contactFilter==='all'||(contactFilter==='email'&&hasEmail)||(contactFilter==='phone'&&hasPhone)||(contactFilter==='both'&&hasEmail&&hasPhone)||(contactFilter==='missing'&&!hasEmail&&!hasPhone);
  return matchesContact&&(status==='all'||item.status===status)&&[item.name,item.location,item.email,item.phone].join(' ').toLowerCase().includes(filter.toLowerCase());
 });
 const currentPage=Math.min(page,Math.max(1,Math.ceil(items.length/10)));
 const busy=updateAction.loading||convertAction.loading;
 useEffect(()=>{const timer=setInterval(()=>{if(document.visibilityState==='visible')query.reload();},15000);return()=>clearInterval(timer);},[query.reload]);
 async function search(event){event.preventDefault();setMessage('');const result=await searchAction.execute(form);if(result.ok){setMessage('Search queued. Results will appear automatically. Existing leads are not added twice.');query.reload();}}
 async function run(id){const result=await runAction.execute(id);if(result.ok){setMessage('Search queued.');query.reload();}}
 async function schedule(search){const result=await scheduleAction.execute({id:search._id,daily:!search.daily});if(result.ok)query.reload();}
 function open(lead){setSelected(lead);setEdit({email:lead.email,phone:lead.phone,notes:lead.notes,status:lead.status,name:lead.name});updateAction.clearError();convertAction.clearError();}
 async function save(event){event.preventDefault();const {name,...data}=edit;const result=await updateAction.execute({id:selected._id,data});if(result.ok){setSelected(null);setMessage('Lead updated.');query.reload();}}
 async function convert(){const result=await convertAction.execute({id:selected._id,data:{email:edit.email,name:edit.name,phone:edit.phone,notes:edit.notes}});if(result.ok){setClientId(result.data.client._id);setSelected(null);setMessage('Lead converted to a client.');query.reload();}}
 async function download(){const result=await exportAction.execute();if(!result.ok)return;const url=URL.createObjectURL(new Blob([result.data],{type:'text/csv;charset=utf-8'}));const anchor=document.createElement('a');anchor.href=url;anchor.download='anukode-leads.csv';anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 const columns=[
  {key:'name',label:'Business',render:lead=><div><Link className="font-semibold text-blue-700" to={"/admin/leads/"+lead._id}>{lead.name} ?</Link><p className="mt-1 text-xs text-slate-500">{lead.category} · {lead.location}</p>{safeLink(lead.sourceUrl)&&<a className="text-xs text-blue-700" href={lead.sourceUrl} target="_blank" rel="noreferrer">View source ↗</a>}</div>},
  {key:'contact',label:'Contact',render:lead=><div className="space-y-1 text-xs"><p>{lead.email||'Email not listed'}</p><p>{lead.phone||'Phone not listed'}</p>{safeLink(lead.website)&&<a href={lead.website} target="_blank" rel="noreferrer" className="text-blue-700">Website ↗</a>}</div>},
  {key:'notes',label:'Lead notes',render:lead=><p className="max-w-xs whitespace-pre-line text-xs leading-6 text-slate-600">{lead.notes||'Review business details before contacting.'}</p>},
  {key:'status',label:'Stage',render:lead=><div className="space-y-2"><StatusBadge tone={lead.status==='converted'?'success':'info'}>{lead.status}</StatusBadge>{lead.dealReadyAt&&<StatusBadge tone="success">Deal ready</StatusBadge>}</div>},
  {key:'expiry',label:'Availability',render:lead=><div className="space-y-2 text-xs text-slate-500">{lead.clientId||lead.dealReadyAt||lead.hasReply?<span>Retained — client activity</span>:<span>{Math.max(0,Math.ceil((new Date(lead.expiresAt)-Date.now())/60000))} min left</span>}{lead.pitchedAt&&<StatusBadge tone="info">Pitched · {lead.pitchMethod}</StatusBadge>}{lead.unreadCount>0&&<Link className="block font-semibold text-emerald-700" to={'/admin/leads/'+lead._id}>{lead.unreadCount} new replies →</Link>}</div>},
  {key:'actions',label:'Manage',render:lead=><div className="flex min-w-40 flex-col items-start gap-2"><Link className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white" to={'/admin/leads/'+lead._id}>Pitch / conversation</Link>{!lead.pitchedAt&&<AdminButton variant="secondary" loading={manualPitch.loading} onClick={()=>markPitched(lead._id)}>Mark pitched manually</AdminButton>}{lead.clientId?<Link className="text-xs font-semibold text-blue-700" to={'/admin/clients/'+lead.clientId}>Open client →</Link>:<AdminButton variant="ghost" disabled={busy} onClick={()=>open(lead)}>Review / convert</AdminButton>}</div>},
 ];
 return <>
 <AdminPageHeader title="Lead finder" description="Unanswered leads expire after 24 hours. Replies, agreed deals and converted clients are retained." action={<><AdminButton variant="secondary" loading={exportAction.loading} onClick={download}><Download size={16}/>Export all CSV</AdminButton><AdminButton variant="secondary" onClick={query.reload}><RefreshCw size={16}/>Refresh</AdminButton></>}/>
 <Alert>{manualPitch.error||searchAction.error||runAction.error||scheduleAction.error||exportAction.error}</Alert>
 {message&&<Alert variant="success">{message} {clientId&&<Link className="underline" to={'/admin/clients/'+clientId}>Open client</Link>}</Alert>}
 <AdminCard title="Find new leads" description="Try restaurant + Jaipur, India. Each search imports up to 50 matching businesses. Map coverage varies by city and category." className="mb-6">
 <form onSubmit={search} className="grid gap-5 md:grid-cols-2"><FormField label="Business category" required value={form.category} disabled={searchAction.loading} onChange={event=>setForm({...form,category:event.target.value})}/><FormField label="City / neighbourhood and country" required placeholder="Jaipur, India" value={form.location} disabled={searchAction.loading} onChange={event=>setForm({...form,location:event.target.value})}/><div className="md:col-span-2"><CheckboxField label="Only save social-profile candidates with an unlisted website or detected website issues" checked={form.screening} onChange={event=>setForm({...form,screening:event.target.checked})}/><p className="mt-2 text-xs text-slate-500">Social strength and website absence need manual verification. Inconclusive website checks are excluded.</p></div><CheckboxField label="Repeat every day" checked={form.daily} onChange={event=>setForm({...form,daily:event.target.checked})}/><CheckboxField label="Add OpenAI lead notes" checked={form.useAI} disabled={!data.configuration?.aiReady} onChange={event=>setForm({...form,useAI:event.target.checked})}/>{!data.configuration?.aiReady&&<p className="text-xs text-slate-500 md:col-span-2">AI notes need OPENAI_API_KEY and OPENAI_LEAD_MODEL in server/.env. Business search works without AI.</p>}<FormActions label="Find leads" loading={searchAction.loading}/></form>
 </AdminCard>
 {selected&&<AdminCard title={'Review: '+selected.name} className="mb-6"><form onSubmit={save} className="grid gap-4 md:grid-cols-2"><FormField label="Client / contact name" value={edit.name} disabled={busy} onChange={event=>setEdit({...edit,name:event.target.value})}/><FormField label="Email (required for conversion)" type="email" value={edit.email} disabled={busy} onChange={event=>setEdit({...edit,email:event.target.value})}/><FormField label="Phone" value={edit.phone} disabled={busy} onChange={event=>setEdit({...edit,phone:event.target.value})}/><FormField label="Stage" as="select" value={edit.status} disabled={busy} onChange={event=>setEdit({...edit,status:event.target.value})}>{['new','contacted','qualified','lost'].map(value=><option key={value}>{value}</option>)}</FormField><FormField label="Notes" as="textarea" className="md:col-span-2" value={edit.notes} disabled={busy} onChange={event=>setEdit({...edit,notes:event.target.value})}/><div className="md:col-span-2"><Alert>{updateAction.error||convertAction.error}</Alert></div><div className="flex flex-wrap gap-3 md:col-span-2"><AdminButton type="submit" loading={updateAction.loading} disabled={busy}>Save lead</AdminButton><AdminButton type="button" variant="secondary" loading={convertAction.loading} disabled={busy||!edit.email.trim()} onClick={convert}>Convert to client</AdminButton><AdminButton type="button" variant="ghost" disabled={busy} onClick={()=>setSelected(null)}>Cancel</AdminButton></div></form></AdminCard>}
 <AdminCard title="Saved searches & daily runs" description="Daily runs happen every 24 hours while the backend is online; missed runs resume after restart." className="mb-6"><div className="space-y-4">{!(data.searches||[]).length&&<p className="text-sm text-slate-500">Your searches will appear here.</p>}{(data.searches||[]).map(search=>{const running=search.leaseUntil&&new Date(search.leaseUntil)>new Date();const queued=search.nextRunAt&&new Date(search.nextRunAt)<=new Date();return <div key={search._id} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4"><div><strong className="text-sm">{search.category} · {search.location}</strong><p className="mt-1 text-xs text-slate-500">{running?'Searching…':queued?'Queued':search.lastRunAt?`${search.lastCount} new leads · ${formatDate(search.lastRunAt)}`:'Not run yet'}{search.daily&&search.nextRunAt?' · Next '+formatDate(search.nextRunAt):''}</p>{search.lastResult?.found!==undefined&&<p className="mt-1 text-xs text-slate-500">{search.lastResult.found} found ? {search.lastResult.imported} imported ? {search.lastResult.existing} already saved</p>}{search.lastResult?.warning&&<p role="status" className="mt-2 max-w-xl text-xs text-amber-700">{search.lastResult.warning}</p>}{search.lastError&&<p role="alert" className="mt-2 max-w-xl text-xs text-red-600">{search.lastError}</p>}</div><div className="flex gap-2"><AdminButton variant="secondary" disabled={running||queued||runAction.loading} onClick={()=>run(search._id)}><Search size={14}/>Run now</AdminButton><AdminButton variant="ghost" disabled={scheduleAction.loading} onClick={()=>schedule(search)}>{search.daily?'Pause daily':'Enable daily'}</AdminButton></div></div>;})}</div></AdminCard>
 <div className="mb-4 flex flex-wrap gap-3"><SearchInput value={filter} onChange={value=>{setFilter(value);setPage(1);}} placeholder="Search business, city or contact…"/><select aria-label="Filter contact details" value={contactFilter} onChange={event=>{setContactFilter(event.target.value);setPage(1);}} className="rounded-xl border border-slate-200 p-2 text-sm"><option value="all">All contact details</option><option value="email">Email found</option><option value="phone">Phone found</option><option value="both">Email and phone found</option><option value="missing">No email or phone</option></select><select aria-label="Filter lead stage" value={status} onChange={event=>{setStatus(event.target.value);setPage(1);}} className="rounded-xl border border-slate-200 p-2 text-sm">{['all','new','contacted','qualified','lost','converted'].map(value=><option key={value}>{value}</option>)}</select></div>
 <DataTable columns={columns} rows={items.slice((currentPage-1)*10,currentPage*10)} loading={query.loading&&!query.data} error={query.error} onRetry={query.reload} caption="Business leads" emptyTitle="No leads found" emptyDescription="Run a search or change your filters. Missing contact details are never invented."/>
 <Pagination page={currentPage} total={items.length} onChange={setPage}/>
 <p className="mt-5 text-xs leading-6 text-slate-500">Showing up to 2,000 recent leads; CSV includes all saved leads. Business data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">OpenStreetMap contributors (ODbL)</a>. Coverage and contact details vary. AI notes are suggestions to review, not verified claims.</p>
 </>;
}
