import * as service from "../../services/testimonials.service.js";
import createApiThunk from "./createApiThunk.js";

export const fetchTestimonials = createApiThunk("testimonials/fetchTestimonials", service.fetchTestimonials);
export const createTestimonial = createApiThunk("testimonials/createTestimonial", service.createTestimonial);
export const updateTestimonial = createApiThunk("testimonials/updateTestimonial", service.updateTestimonial);
export const deleteTestimonial = createApiThunk("testimonials/deleteTestimonial", service.deleteTestimonial);
export const saveTestimonial = createApiThunk("testimonials/saveTestimonial", service.saveTestimonial);
export const fetchTestimonial = createApiThunk("testimonials/fetchTestimonial", service.fetchTestimonial);
