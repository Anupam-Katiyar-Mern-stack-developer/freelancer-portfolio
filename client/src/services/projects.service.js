import api from "../api/client.js";

export async function fetchProjects(_args, config = {}) {
  const response = await api.get("/admin/content/projects", config);
  return response.data;
}

export async function createProject(data, config = {}) {
  const response = await api.post("/admin/content/projects", data, config);
  return response.data;
}

export async function updateProject({ id, data }, config = {}) {
  const response = await api.patch(`/admin/content/projects/${encodeURIComponent(id)}`, data, config);
  return response.data;
}

export async function deleteProject(id, config = {}) {
  const response = await api.delete(`/admin/content/projects/${encodeURIComponent(id)}`, config);
  return response.data;
}

export async function fetchPublicProject(slug, config = {}) {
  const response = await api.get(`/projects/${encodeURIComponent(slug)}`, config);
  return response.data;
}

export async function saveProject({ id, data }, config = {}) {
  return id != null ? updateProject({ id, data }, config) : createProject(data, config);
}

export async function fetchProject(id, config = {}) {
  const response = await api.get(`/admin/content/projects/${encodeURIComponent(id)}`, config);
  return response.data;
}
