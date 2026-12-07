import * as service from "../../services/onboarding.service.js";
import createApiThunk from "./createApiThunk.js";

export const fetchRequirementInvite = createApiThunk("onboarding/fetchRequirementInvite", service.fetchRequirementInvite);
export const submitRequirements = createApiThunk("onboarding/submitRequirements", service.submitRequirements);
export const fetchTestimonialInvite = createApiThunk("onboarding/fetchTestimonialInvite", service.fetchTestimonialInvite);
export const submitTestimonial = createApiThunk("onboarding/submitTestimonial", service.submitTestimonial);
