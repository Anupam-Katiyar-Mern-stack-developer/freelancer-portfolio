import * as thunks from "../thunks/services.thunks.js";
import createResourceSlice from "./createResourceSlice.js";

const servicesSlice = createResourceSlice("services", thunks, ["fetchServices","fetchService"]);

export const { clearMutation } = servicesSlice.actions;
export default servicesSlice.reducer;
