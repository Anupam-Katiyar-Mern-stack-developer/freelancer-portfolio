import * as service from "../../services/clients.service.js";
import createApiThunk from "./createApiThunk.js";

export const fetchClients = createApiThunk("clients/fetchClients", service.fetchClients);
export const fetchClient = createApiThunk("clients/fetchClient", service.fetchClient);
export const createRequirementInvite = createApiThunk("clients/createRequirementInvite", service.createRequirementInvite);
export const createPaymentLink = createApiThunk("clients/createPaymentLink", service.createPaymentLink);
export const createTestimonialLink = createApiThunk("clients/createTestimonialLink", service.createTestimonialLink);
export const exportClients = createApiThunk("clients/exportClients", service.exportClients);
