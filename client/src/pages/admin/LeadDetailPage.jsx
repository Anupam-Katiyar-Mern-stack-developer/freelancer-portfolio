import {useEffect,useState} from 'react';
import {useParams,Link} from 'react-router-dom';
import * as thunks from '../../store/thunks/workflow.thunks.js';
import {updateLead,convertLead,enrichLeadContacts} from '../../store/thunks/leads.thunks.js';
import useReduxQuery from '../../hooks/useReduxQuery.js';
import useReduxAction from '../../hooks/useReduxAction.js';
import {AdminPageHeader,AdminCard,AdminButton,FormField,CheckboxField,Alert,LoadingState,StatusBadge} from '../../components/common/admin/index.js';
import PrivateLink from '../../components/common/admin/PrivateLink.jsx';
import MessageThread from '../../components/common/admin/MessageThread.jsx';

export default function LeadDetailPage(){
 const {id}=useParams();
 const query=useReduxQuery('workflow',thunks.fetchLeadThread,id);
 const gmail=useReduxQuery('workflow',thunks.fetchGmailStatus);
 const connect=useReduxAction('workflow',thunks.connectGmail);
 const disconnect=useReduxAction('workflow',thunks.disconnectGmail);
 const review=useReduxAction('workflow',thunks.reviewLead);
 const draft=useReduxAction('workflow',thunks.draftPitch);
 const pitch=useReduxAction('workflow',thunks.pitchLead);
 const sync=useReduxAction('workflow',thunks.syncLeadInbox);
 const ready=useReduxAction('workflow',thunks.markDealReady);
 const update=useReduxAction('leads',updateLead);
 const convert=useReduxAction('leads',convertLead);
 const enrich=useReduxAction('leads',enrichLeadContacts);
 const [contact,setContact]=useState({email:'',phone:''});
 const [social,setSocial]=useState({instagram:'',facebook:'',linkedin:'',socialVerified:false});
 const [composer,setComposer]=useState({subject:'A website idea for your business',body:'',channel:'email'});
 const [result,setResult]=useState(null);const [notice,setNotice]=useState('');
 const lead=query.data?.lead;
 useEffect(()=>{if(lead){setContact({email:lead.email,phone:lead.phone});setSocial({instagram:lead.socialLinks?.instagram||'',facebook:lead.socialLinks?.facebook||'',linkedin:lead.socialLinks?.linkedin||'',socialVerified:lead.socialVerified});}},[lead?._id]);
 useEffect(()=>{const timer=setInterval(()=>{if(document.visibilityState==='visible')query.reload();},15000);return()=>clearInterval(timer);},[query.reload]);
 async function findContacts(){const response=await enrich.execute(id);if(response.ok){const updated=response.data.lead;setContact({email:updated.email,phone:updated.phone});setNotice(updated.contactEnrichment?.status==='complete'?'Phone and email available. Review the sources before contacting.':'Lookup completed. Some contacts may not be publicly listed.');query.reload();}}
 async function saveContact(event){event.preventDefault();if((await update.execute({id,data:contact})).ok){setNotice('Contact saved.');query.reload();}}
 async function saveReview(event){event.preventDefault();if((await review.execute({id,data:social})).ok){setNotice('Review saved.');query.reload();}}
 async function audit(){if((await review.execute({id,data:{audit:true}})).ok)query.reload();}
 async function makeDraft(){const response=await draft.execute(id);if(response.ok)setComposer(previous=>({...previous,...response.data}));}
 async function send(event){event.preventDefault();setResult(null);const response=await pitch.execute({id,data:composer});if(response.ok){setResult(response.data);setNotice(composer.channel==='email'?'Email accepted by Gmail. Delivery is not guaranteed.':composer.channel==='whatsapp'?'Message prepared. Open WhatsApp below to send.':'Private conversation link created.');}query.reload();}
 async function syncInbox(){const response=await sync.execute(id);if(response.ok){setNotice(`${response.data.imported} new replies imported.${response.data.moreAvailable?' More than 50 replies exist; older history is not shown.':''}`);query.reload();}}
 async function markReady(){if((await ready.execute(id)).ok)query.reload();}
 async function convertClient(){const response=await convert.execute({id,data:{email:lead.email}});if(response.ok){setNotice('Client created. Open client to send the requirement link.');query.reload();}}
 async function connectMailbox(){const response=await connect.execute();if(response.ok)window.location.assign(response.data.url);}
 async function disconnectMailbox(){if((await disconnect.execute()).ok)gmail.reload();}
 if(query.loading&&!lead)return <LoadingState/>;
 if(!lead)return <Alert action={<AdminButton onClick={query.reload}>Retry</AdminButton>}>{query.error||'Lead not found'}</Alert>;
 const error=enrich.error||review.error||draft.error||pitch.error||sync.error||ready.error||update.error||convert.error||connect.error||disconnect.error;
 return <>
 <Link to="/admin/leads" className="mb-5 inline-block text-sm text-blue-700">← Lead finder</Link>
 <AdminPageHeader title={lead.name} description={lead.category+' · '+lead.location} action={lead.clientId?<Link className="text-sm font-semibold text-blue-700" to={'/admin/clients/'+lead.clientId}>Open client →</Link>:<AdminButton disabled={!lead.dealReadyAt||convert.loading} loading={convert.loading} onClick={convertClient}>Convert to client</AdminButton>}/>
 <Alert>{error}</Alert>{notice&&<Alert variant="success">{notice}</Alert>}
 <div className="mb-6 flex flex-wrap gap-3"><StatusBadge tone="info">{lead.status}</StatusBadge><StatusBadge tone={lead.dealReadyAt?'success':'warning'}>{lead.dealReadyAt?'Deal ready':'Awaiting agreement'}</StatusBadge><StatusBadge tone={lead.socialVerified?'success':'neutral'}>{lead.socialVerified?'Social presence manually verified':'Social review needed'}</StatusBadge></div>
 <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_350px]"><div className="space-y-6">
 <AdminCard title="Pitch & follow-up" description="Review your message before sending. Gmail uses your logo and a branded template; subject includes a reply-matching reference."><form onSubmit={send} className="space-y-4"><FormField label="Subject" required value={composer.subject} onChange={event=>setComposer({...composer,subject:event.target.value})}/><FormField label="Your message" as="textarea" required value={composer.body} onChange={event=>setComposer({...composer,body:event.target.value})}/><FormField label="Send via" as="select" value={composer.channel} onChange={event=>setComposer({...composer,channel:event.target.value})}><option value="email">Gmail email</option><option value="whatsapp">WhatsApp (open and send)</option><option value="portal">Private conversation link</option></FormField><div className="flex flex-wrap gap-3"><AdminButton type="submit" loading={pitch.loading}> {composer.channel==='email'?'Send email pitch':'Prepare message'}</AdminButton><AdminButton type="button" variant="secondary" loading={draft.loading} onClick={makeDraft}>Draft with AI</AdminButton></div></form>{result?.link&&<div className="mt-5"><PrivateLink link={result.link} title="Private conversation"/>{result.whatsappUrl&&<a className="mt-3 inline-block rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white" href={result.whatsappUrl} target="_blank" rel="noreferrer">Open WhatsApp & send ↗</a>}</div>}</AdminCard>
 <AdminCard title="Conversation" action={<AdminButton variant="secondary" onClick={query.reload}>Refresh</AdminButton>}><MessageThread messages={query.data.messages}/><p className="mt-5 text-xs text-slate-500">Portal replies appear automatically. Use Sync Gmail for email replies. Mark deal ready only after agreement; an email reply alone does not mark a deal done.</p><div className="mt-4 flex flex-wrap gap-3"><AdminButton variant="secondary" loading={sync.loading} disabled={!gmail.data?.connected} onClick={syncInbox}>Sync Gmail replies</AdminButton><AdminButton variant="secondary" loading={ready.loading} disabled={Boolean(lead.dealReadyAt)} onClick={markReady}>Mark deal ready</AdminButton></div></AdminCard>
 </div><aside className="space-y-6">
 <AdminCard title="Contact details"><AdminButton variant="secondary" loading={enrich.loading} disabled={update.loading} onClick={findContacts}>Find phone &amp; email</AdminButton><p className="my-3 text-xs text-slate-500">Checks the business website and contact pages. Google Maps lookup runs when configured.</p>{(lead.contactEnrichment?.sources||[]).map((source,index)=><p key={index} className="my-2 text-xs">{source.field}: {/^(https?):\/\//i.test(source.url||'')?<a className="text-blue-700 underline" href={source.url} target="_blank" rel="noreferrer">{source.provider==='google_places'?'Google Maps':'Business website'} ?</a>:source.provider}</p>)}{(lead.contactEnrichment?.warnings||[]).map((warning,index)=><p key={index} className="my-2 text-xs text-amber-700">{warning}</p>)}<form onSubmit={saveContact} className="space-y-4"><FormField label="Email" type="email" value={contact.email} onChange={event=>setContact({...contact,email:event.target.value})}/><FormField label="Phone with country code" value={contact.phone} onChange={event=>setContact({...contact,phone:event.target.value})}/><AdminButton type="submit" loading={update.loading} disabled={enrich.loading}>Save contact</AdminButton></form></AdminCard>
 <AdminCard title="Website review"><p className="break-all text-sm text-slate-600">{lead.website||'Website not listed — verify manually'}</p><p className="mt-3 text-xs text-slate-500">{lead.websiteAudit?.state?.replaceAll('_',' ')||'Not checked'}</p><ul className="my-3 space-y-2 text-sm text-slate-700">{(lead.websiteAudit?.issues||[]).map(issue=><li key={issue}>• {issue}</li>)}</ul><p className="mb-4 text-xs leading-6 text-slate-500">{lead.websiteAudit?.summary||'Basic homepage signals; not a full browser, accessibility or security audit.'}</p><AdminButton variant="secondary" loading={review.loading} onClick={audit}>Check website</AdminButton></AdminCard>
 <AdminCard title="Social presence"><form onSubmit={saveReview} className="space-y-4">{['instagram','facebook','linkedin'].map(field=><div key={field}><FormField label={field} type="url" value={social[field]} onChange={event=>setSocial({...social,[field]:event.target.value})}/>{/^https?:\/\//.test(social[field])&&<a className="text-xs text-blue-700" href={social[field]} target="_blank" rel="noreferrer">Review profile ↗</a>}</div>)}<CheckboxField label="I verified this business has suitable social presence" checked={social.socialVerified} onChange={event=>setSocial({...social,socialVerified:event.target.checked})}/><AdminButton type="submit" loading={review.loading}>Save review</AdminButton></form></AdminCard>
 <AdminCard title="Gmail connection"><p className="mb-3 text-xs text-slate-600">{gmail.data?.connected?gmail.data.email:'Connect Gmail to send pitches and sync matching replies. Google OAuth credentials are required.'}</p><AdminButton variant="secondary" loading={connect.loading||disconnect.loading} onClick={gmail.data?.connected?disconnectMailbox:connectMailbox}>{gmail.data?.connected?'Disconnect Gmail':'Connect Gmail'}</AdminButton></AdminCard>
 </aside></div>
 </>;
}
