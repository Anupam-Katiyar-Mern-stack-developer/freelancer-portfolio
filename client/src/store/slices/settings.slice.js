import * as thunks from "../thunks/settings.thunks.js";
import createResourceSlice from "./createResourceSlice.js";

const settingsSlice = createResourceSlice("settings", thunks, ["fetchSettings"]);

export const { clearMutation } = settingsSlice.actions;
export default settingsSlice.reducer;
