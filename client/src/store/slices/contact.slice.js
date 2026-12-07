import * as thunks from "../thunks/contact.thunks.js";
import createResourceSlice from "./createResourceSlice.js";

const contactSlice = createResourceSlice("contact", thunks, ["fetchContacts", "fetchContact"]);

export const { clearMutation } = contactSlice.actions;
export default contactSlice.reducer;
