import * as thunks from "../thunks/auth.thunks.js";
import createResourceSlice from "./createResourceSlice.js";

const authSlice = createResourceSlice("auth", thunks, ["fetchAdminProfile"]);

export const { clearMutation } = authSlice.actions;
export default authSlice.reducer;
