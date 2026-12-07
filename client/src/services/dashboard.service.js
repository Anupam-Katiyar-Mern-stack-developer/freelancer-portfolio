import api from "../api/client.js";

export async function fetchDashboard(params, config = {}) {
  const response = await api.get("/admin/dashboard", { ...config, params });
  return response.data;
}

