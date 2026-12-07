import api from "../api/client.js";

export async function loginAdmin(data, config = {}) {
  const response = await api.post("/auth/admin/login", data, config);
  return response.data;
}

export async function registerAdmin(data, config = {}) {
  const response = await api.post("/auth/admin/register", data, config);
  return response.data;
}

export async function fetchAdminProfile(_args, config = {}) {
  const response = await api.get("/auth/admin/me", config);
  return response.data;
}

