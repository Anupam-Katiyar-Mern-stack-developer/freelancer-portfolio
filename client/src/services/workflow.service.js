import api from '../api/client.js';
const id=value=>encodeURIComponent(value);
export async function fetchLeadThread(value,config={}){return (await api.get(`/admin/leads/${id(value)}/thread`,config)).data;}
export async function reviewLead({id:leadId,data},config={}){return (await api.patch(`/admin/leads/${id(leadId)}/review`,data,{...config,timeout:60000})).data;}
export async function draftPitch(leadId,config={}){return (await api.post(`/admin/leads/${id(leadId)}/draft`,undefined,{...config,timeout:90000})).data;}
export async function pitchLead({id:leadId,data},config={}){return (await api.post(`/admin/leads/${id(leadId)}/pitch`,data,{...config,timeout:90000})).data;}
export async function markDealReady(leadId,config={}){return (await api.post(`/admin/leads/${id(leadId)}/deal-ready`,undefined,config)).data;}
export async function syncLeadInbox(leadId,config={}){return (await api.post(`/admin/leads/${id(leadId)}/sync-inbox`,undefined,{...config,timeout:120000})).data;}
export async function fetchGmailStatus(_args,config={}){return (await api.get('/admin/integrations/gmail',config)).data;}
export async function connectGmail(_args,config={}){return (await api.post('/admin/integrations/gmail/connect',undefined,config)).data;}
export async function disconnectGmail(_args,config={}){return (await api.delete('/admin/integrations/gmail',config)).data;}
export async function fetchConversation(token,config={}){return (await api.get(`/conversations/${id(token)}`,config)).data;}
export async function replyConversation({token,data},config={}){return (await api.post(`/conversations/${id(token)}`,data,config)).data;}
export async function createRequirementLink({id:clientId,data},config={}){return (await api.post(`/admin/clients/${id(clientId)}/requirement-links`,data,{...config,timeout:90000})).data;}
export async function exportRequirements(clientId,config={}){return (await api.get(`/admin/clients/${id(clientId)}/requirements/export`,{...config,responseType:'text'})).data;}

export async function markManualPitch(leadId,config={}){return (await api.post(`/admin/leads/${id(leadId)}/manual-pitch`,undefined,config)).data;}
export async function fetchLeadNotifications(_args,config={}){return (await api.get('/admin/leads/notifications',config)).data;}
