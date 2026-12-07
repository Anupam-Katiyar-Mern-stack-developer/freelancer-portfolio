import * as service from "../../services/dashboard.service.js";
import createApiThunk from "./createApiThunk.js";

export const fetchDashboard = createApiThunk("dashboard/fetchDashboard", service.fetchDashboard);
