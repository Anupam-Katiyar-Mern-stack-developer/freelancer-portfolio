import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 20000,
});

api.interceptors.request.use(config => {
  const token = sessionStorage.getItem("anukode_admin_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(response => response, error => {
  if (error.response?.status === 401 && window.location.pathname.startsWith("/admin")) {
    sessionStorage.removeItem("anukode_admin_token");
    sessionStorage.removeItem("anukode_admin");
    if (window.location.pathname !== "/admin/login") window.location.assign("/admin/login");
  }
  return Promise.reject(error);
});

export default api;
