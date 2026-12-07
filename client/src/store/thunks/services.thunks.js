import * as service from "../../services/services.service.js";
import createApiThunk from "./createApiThunk.js";

export const fetchServices = createApiThunk("services/fetchServices", service.fetchServices);
export const createService = createApiThunk("services/createService", service.createService);
export const updateService = createApiThunk("services/updateService", service.updateService);
export const deleteService = createApiThunk("services/deleteService", service.deleteService);
export const saveService = createApiThunk("services/saveService", service.saveService);
export const fetchService = createApiThunk("services/fetchService", service.fetchService);
