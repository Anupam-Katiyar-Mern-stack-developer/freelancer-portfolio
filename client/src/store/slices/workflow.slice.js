import * as thunks from '../thunks/workflow.thunks.js';
import createResourceSlice from './createResourceSlice.js';
export default createResourceSlice('workflow',thunks,['fetchLeadThread','fetchGmailStatus','fetchConversation','fetchLeadNotifications']).reducer;
