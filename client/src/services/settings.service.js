import api from "../api/client.js";

export async function fetchSettings(_args, config = {}) {
  const response = await api.get("/admin/settings", config);
  return response.data;
}

export async function saveSettings(data, config = {}) {
  const response = await api.patch("/admin/settings", data, config);
  return response.data;
}


export async function deleteSettings(_args, config = {}) {
  return (await api.delete("/admin/settings", config)).data;
}
