import api from "../api/client.js";

export async function fetchTestimonials(_args, config = {}) {
  const response = await api.get("/admin/content/testimonials", config);
  return response.data;
}

export async function createTestimonial(data, config = {}) {
  const response = await api.post("/admin/content/testimonials", data, config);
  return response.data;
}

export async function updateTestimonial({ id, data }, config = {}) {
  const response = await api.patch(`/admin/content/testimonials/${encodeURIComponent(id)}`, data, config);
  return response.data;
}

export async function deleteTestimonial(id, config = {}) {
  const response = await api.delete(`/admin/content/testimonials/${encodeURIComponent(id)}`, config);
  return response.data;
}

export async function saveTestimonial({ id, data }, config = {}) {
  return id != null ? updateTestimonial({ id, data }, config) : createTestimonial(data, config);
}

export async function fetchTestimonial(id, config = {}) {
  const response = await api.get(`/admin/content/testimonials/${encodeURIComponent(id)}`, config);
  return response.data;
}
