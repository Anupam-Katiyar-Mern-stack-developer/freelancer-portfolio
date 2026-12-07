import * as thunks from "../thunks/clients.thunks.js";
import createResourceSlice from "./createResourceSlice.js";

const clientsSlice = createResourceSlice("clients", thunks, ["fetchClients","fetchClient","exportClients"]);

export const { clearMutation } = clientsSlice.actions;
export default clientsSlice.reducer;
