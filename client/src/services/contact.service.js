import api from "../api/client.js";

export async function submitContact(data, config = {}) {
  const response = await api.post("/contact", data, config);
  return response.data;
}


export async function fetchContacts(_args, config = {}) {
  return (await api.get("/admin/contacts", config)).data;
}
export async function fetchContact(id, config = {}) {
  return (await api.get(`/admin/contacts/${encodeURIComponent(id)}`, config)).data;
}
export async function createContact(data, config = {}) {
  return (await api.post("/admin/contacts", data, config)).data;
}
export async function updateContact({ id, data }, config = {}) {
  return (await api.patch(`/admin/contacts/${encodeURIComponent(id)}`, data, config)).data;
}
export async function deleteContact(id, config = {}) {
  return (await api.delete(`/admin/contacts/${encodeURIComponent(id)}`, config)).data;
}
export async function saveContact({ id, data }, config = {}) {
  return id != null ? updateContact({ id, data }, config) : createContact(data, config);
}
