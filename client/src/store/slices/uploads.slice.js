import * as thunks from "../thunks/uploads.thunks.js";
import createResourceSlice from "./createResourceSlice.js";

const uploadsSlice = createResourceSlice("uploads", thunks, []);

export const { clearMutation } = uploadsSlice.actions;
export default uploadsSlice.reducer;
