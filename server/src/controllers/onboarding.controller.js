import * as service from "../services/onboarding.service.js";
import { serviceHandler } from "../utils/serviceHandler.js";
export const getRequirementInvite = serviceHandler(service.getRequirementInvite);
export const submitRequirements = serviceHandler(service.submitRequirements);
export const getTestimonialInvite = serviceHandler(service.getTestimonialInvite);
export const submitTestimonial = serviceHandler(service.submitTestimonial);
