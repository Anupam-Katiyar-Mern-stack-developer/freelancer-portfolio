import * as service from "../../services/site.service.js";
import createApiThunk from "./createApiThunk.js";

export const fetchSiteData = createApiThunk("site/fetchSiteData", service.fetchSiteData, {
  condition(args, { getState }) {
    const site = getState().site;
    if (args?.force) return true;
    if (site.loading) return false;
    return !site.fetchedAt || Date.now() - site.fetchedAt >= 30000;
  },
});
