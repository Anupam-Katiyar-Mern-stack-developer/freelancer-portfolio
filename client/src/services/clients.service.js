import api from "../api/client.js";

export async function fetchClients(params, config = {}) {
  const response = await api.get("/admin/clients", { ...config, params });
  return response.data;
}

export async function fetchClient(id, config = {}) {
  const response = await api.get(`/admin/clients/${encodeURIComponent(id)}`, config);
  return response.data;
}

export async function createRequirementInvite(data, config = {}) {
  const response = await api.post("/admin/onboarding/requirements", data, { ...config, timeout: 90000 });
  return response.data;
}

export async function createPaymentLink({ id, data }, config = {}) {
  const response = await api.post(`/admin/clients/${encodeURIComponent(id)}/payment-links`, data, { ...config, timeout: 90000 });
  return response.data;
}

export async function createTestimonialLink({ id, data }, config = {}) {
  const response = await api.post(`/admin/clients/${encodeURIComponent(id)}/testimonial-links`, data, { ...config, timeout: 90000 });
  return response.data;
}

export async function exportClients(_args, config = {}) {
  const response = await api.get("/admin/clients/export", { ...config, responseType: "text" });
  return response.data;
}

