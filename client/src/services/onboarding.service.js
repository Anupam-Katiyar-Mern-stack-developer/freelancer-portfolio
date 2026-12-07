import api from "../api/client.js";

export async function fetchRequirementInvite(token, config = {}) {
  const response = await api.get(`/onboarding/requirements/${encodeURIComponent(token)}`, config);
  return response.data;
}

export async function submitRequirements({ token, data }, config = {}) {
  const response = await api.post(`/onboarding/requirements/${encodeURIComponent(token)}`, data, config);
  return response.data;
}

export async function fetchTestimonialInvite(token, config = {}) {
  const response = await api.get(`/onboarding/testimonial/${encodeURIComponent(token)}`, config);
  return response.data;
}

export async function submitTestimonial({ token, data }, config = {}) {
  const response = await api.post(`/onboarding/testimonial/${encodeURIComponent(token)}`, data, config);
  return response.data;
}

