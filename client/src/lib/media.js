const apiOrigin = new URL(import.meta.env.VITE_API_URL || "http://localhost:5000/api", globalThis.location?.origin || "http://localhost:5000").origin;

export function resolveImageUrl(url = "", key = "") {
  const value = url.trim();
  if (!value && key) return `${apiOrigin}/uploads/${key.split("/").map(encodeURIComponent).join("/")}`;
  if (!value) return "";
  if (value.startsWith("/uploads/") || value.startsWith("uploads/")) return new URL(value.replace(/^\/?uploads\//, "/uploads/"), apiOrigin).href;
  return value;
}
