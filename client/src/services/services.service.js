import api from "../api/client.js";

export async function fetchServices(_args, config = {}) {
  const response = await api.get("/admin/content/services", config);
  return response.data;
}

export async function createService(data, config = {}) {
  const response = await api.post("/admin/content/services", data, config);
  return response.data;
}

export async function updateService({ id, data }, config = {}) {
  const response = await api.patch(`/admin/content/services/${encodeURIComponent(id)}`, data, config);
  return response.data;
}

export async function deleteService(id, config = {}) {
  const response = await api.delete(`/admin/content/services/${encodeURIComponent(id)}`, config);
  return response.data;
}

export async function saveService({ id, data }, config = {}) {
  return id != null ? updateService({ id, data }, config) : createService(data, config);
}

export async function fetchService(id, config = {}) {
  const response = await api.get(`/admin/content/services/${encodeURIComponent(id)}`, config);
  return response.data;
}
