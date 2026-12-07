import * as service from "../../services/settings.service.js";
import createApiThunk from "./createApiThunk.js";

export const fetchSettings = createApiThunk("settings/fetchSettings", service.fetchSettings);
export const saveSettings = createApiThunk("settings/saveSettings", service.saveSettings);
export const deleteSettings = createApiThunk("settings/deleteSettings", service.deleteSettings);
