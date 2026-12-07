import * as service from "../services/public.service.js";
import { serviceHandler } from "../utils/serviceHandler.js";
export const siteData = serviceHandler(service.siteData);
export const projectBySlug = serviceHandler(service.projectBySlug);
export { createContactController as submitLead } from './contact.controller.js';
