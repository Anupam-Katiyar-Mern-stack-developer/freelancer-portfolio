import api from '../api/client.js';
export async function fetchLeads(_args,config={}){return (await api.get('/admin/leads',config)).data;}
export async function searchLeads(data,config={}){return (await api.post('/admin/leads/searches',data,config)).data;}
export async function runLeadSearch(id,config={}){return (await api.post(`/admin/leads/searches/${encodeURIComponent(id)}/run`,undefined,config)).data;}
export async function scheduleLeadSearch({id,daily},config={}){return (await api.patch(`/admin/leads/searches/${encodeURIComponent(id)}`,{daily},config)).data;}
export async function updateLead({id,data},config={}){return (await api.patch(`/admin/leads/${encodeURIComponent(id)}`,data,config)).data;}
export async function convertLead({id,data},config={}){return (await api.post(`/admin/leads/${encodeURIComponent(id)}/convert`,data,config)).data;}
export async function exportLeads(_args,config={}){return (await api.get('/admin/leads/export',{...config,responseType:'text'})).data;}

export async function enrichLeadContacts(id,config={}){return (await api.post(`/admin/leads/${encodeURIComponent(id)}/enrich-contacts`,undefined,{...config,timeout:90000})).data;}
