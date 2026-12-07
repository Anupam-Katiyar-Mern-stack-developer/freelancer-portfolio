import api from "../api/client.js";

export async function fetchSkills(_args, config = {}) {
  const response = await api.get("/admin/content/skills", config);
  return response.data;
}

export async function createSkill(data, config = {}) {
  const response = await api.post("/admin/content/skills", data, config);
  return response.data;
}

export async function updateSkill({ id, data }, config = {}) {
  const response = await api.patch(`/admin/content/skills/${encodeURIComponent(id)}`, data, config);
  return response.data;
}

export async function deleteSkill(id, config = {}) {
  const response = await api.delete(`/admin/content/skills/${encodeURIComponent(id)}`, config);
  return response.data;
}

export async function saveSkill({ id, data }, config = {}) {
  return id != null ? updateSkill({ id, data }, config) : createSkill(data, config);
}

export async function fetchSkill(id, config = {}) {
  const response = await api.get(`/admin/content/skills/${encodeURIComponent(id)}`, config);
  return response.data;
}
