import * as service from '../../services/workflow.service.js';
import createApiThunk from './createApiThunk.js';
export const fetchLeadThread=createApiThunk('workflow/fetchLeadThread',service.fetchLeadThread);
export const reviewLead=createApiThunk('workflow/reviewLead',service.reviewLead);
export const draftPitch=createApiThunk('workflow/draftPitch',service.draftPitch);
export const pitchLead=createApiThunk('workflow/pitchLead',service.pitchLead);
export const markDealReady=createApiThunk('workflow/markDealReady',service.markDealReady);
export const syncLeadInbox=createApiThunk('workflow/syncLeadInbox',service.syncLeadInbox);
export const fetchGmailStatus=createApiThunk('workflow/fetchGmailStatus',service.fetchGmailStatus);
export const connectGmail=createApiThunk('workflow/connectGmail',service.connectGmail);
export const disconnectGmail=createApiThunk('workflow/disconnectGmail',service.disconnectGmail);
export const fetchConversation=createApiThunk('workflow/fetchConversation',service.fetchConversation);
export const replyConversation=createApiThunk('workflow/replyConversation',service.replyConversation);
export const createRequirementLink=createApiThunk('workflow/createRequirementLink',service.createRequirementLink);
export const exportRequirements=createApiThunk('workflow/exportRequirements',service.exportRequirements);

export const markManualPitch=createApiThunk('workflow/markManualPitch',service.markManualPitch);
export const fetchLeadNotifications=createApiThunk('workflow/fetchLeadNotifications',service.fetchLeadNotifications);
