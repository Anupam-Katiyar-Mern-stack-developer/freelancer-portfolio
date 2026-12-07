import api from "../api/client.js";

export async function fetchSiteData(_args, config = {}) {
  const response = await api.get("/site-data", config);
  return response.data;
}

