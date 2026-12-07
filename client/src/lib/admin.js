export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (error.response?.status === 501) return "This feature is not available on the server yet.";
  return error.response?.data?.message || (error.code === "ERR_NETWORK" ? "Cannot reach the server. Check your connection and try again." : fallback);
}

export function formatDate(value) {
  if (!value || Number.isNaN(new Date(value).getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(value));
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(value) || 0);
}

export function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
