import api from "../api/client.js";

export async function fetchPayments(_args, config = {}) {
  const response = await api.get("/admin/payments", config);
  return response.data;
}

export async function fetchPayment(token, config = {}) {
  const response = await api.get(`/payments/${encodeURIComponent(token)}`, config);
  return response.data;
}

export async function createPaymentOrder(token, config = {}) {
  const response = await api.post(`/payments/${encodeURIComponent(token)}/order`, undefined, config);
  return response.data;
}

export async function verifyPayment({ token, data }, config = {}) {
  const response = await api.post(`/payments/${encodeURIComponent(token)}/verify`, data, config);
  return response.data;
}

