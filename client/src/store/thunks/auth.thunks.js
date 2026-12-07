import * as service from "../../services/auth.service.js";
import createApiThunk from "./createApiThunk.js";

export const loginAdmin = createApiThunk("auth/loginAdmin", service.loginAdmin);
export const registerAdmin = createApiThunk("auth/registerAdmin", service.registerAdmin);
export const fetchAdminProfile = createApiThunk("auth/fetchAdminProfile", service.fetchAdminProfile);
