import * as thunks from '../thunks/leads.thunks.js';
import createResourceSlice from './createResourceSlice.js';
const leadsSlice=createResourceSlice('leads',thunks,['fetchLeads']);
export default leadsSlice.reducer;
