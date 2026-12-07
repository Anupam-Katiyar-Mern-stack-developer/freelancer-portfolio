import * as thunks from "../thunks/testimonials.thunks.js";
import createResourceSlice from "./createResourceSlice.js";

const testimonialsSlice = createResourceSlice("testimonials", thunks, ["fetchTestimonials","fetchTestimonial"]);

export const { clearMutation } = testimonialsSlice.actions;
export default testimonialsSlice.reducer;
