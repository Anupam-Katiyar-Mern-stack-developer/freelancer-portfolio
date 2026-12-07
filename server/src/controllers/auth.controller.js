import * as service from "../services/auth.service.js";
import { serviceHandler } from "../utils/serviceHandler.js";
export const loginAdmin = serviceHandler(service.login);
export const registerAdmin = serviceHandler(service.register);
export const getMe = serviceHandler(service.getMe);
