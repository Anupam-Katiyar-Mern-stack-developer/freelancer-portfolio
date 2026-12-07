import * as thunks from "../thunks/onboarding.thunks.js";
import createResourceSlice from "./createResourceSlice.js";

const onboardingSlice = createResourceSlice("onboarding", thunks, ["fetchRequirementInvite","fetchTestimonialInvite"]);

export const { clearMutation } = onboardingSlice.actions;
export default onboardingSlice.reducer;
