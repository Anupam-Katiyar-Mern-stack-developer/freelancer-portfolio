import * as service from '../../services/leads.service.js';
import createApiThunk from './createApiThunk.js';
export const fetchLeads=createApiThunk('leads/fetchLeads',service.fetchLeads);
export const searchLeads=createApiThunk('leads/searchLeads',service.searchLeads);
export const runLeadSearch=createApiThunk('leads/runLeadSearch',service.runLeadSearch);
export const scheduleLeadSearch=createApiThunk('leads/scheduleLeadSearch',service.scheduleLeadSearch);
export const updateLead=createApiThunk('leads/updateLead',service.updateLead);
export const convertLead=createApiThunk('leads/convertLead',service.convertLead);
export const exportLeads=createApiThunk('leads/exportLeads',service.exportLeads);

export const enrichLeadContacts=createApiThunk('leads/enrichLeadContacts',service.enrichLeadContacts);
