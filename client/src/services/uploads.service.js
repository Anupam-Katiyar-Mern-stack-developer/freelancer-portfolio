import api from "../api/client.js";

export async function uploadImage(data, config = {}) {
  const response = await api.post("/admin/uploads", data, { timeout: 0, ...config });
  return response.data;
}

export async function uploadDocument(data, config = {}) {
  const response = await api.post("/admin/uploads/document", data, { timeout: 0, ...config });
  return response.data;
}

