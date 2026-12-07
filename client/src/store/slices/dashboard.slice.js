import * as thunks from "../thunks/dashboard.thunks.js";
import createResourceSlice from "./createResourceSlice.js";

const dashboardSlice = createResourceSlice("dashboard", thunks, ["fetchDashboard"]);

export const { clearMutation } = dashboardSlice.actions;
export default dashboardSlice.reducer;
