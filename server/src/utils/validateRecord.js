export function recordId(value) {
  if (!/^[1-9]\d*$/.test(String(value)) || !Number.isSafeInteger(Number(value))) {
    const error = new Error("Record ID must be a positive integer");
    error.statusCode = 400;
    throw error;
  }
  return Number(value);
}

export const recordSchemas = {
  projects: { title: "required", slug: "required", category: "text", summary: "required", description: "text", problem: "text", solution: "text", features: "list", techStack: "list", coverImage: "text", coverImageKey: "text", liveUrl: "text", repoUrl: "text", featured: "boolean", published: "boolean", sortOrder: "number" },
  services: { title: "required", slug: "required", shortDescription: "required", description: "text", features: "list", icon: "text", featured: "boolean", published: "boolean", sortOrder: "number" },
  skills: { name: "required", category: "text", level: "text", iconUrl: "text", sortOrder: "number", published: "boolean" },
  testimonials: { clientId: "clientId", name: "required", company: "text", role: "text", projectTitle: "text", rating: "rating", content: "required", approved: "boolean", featured: "boolean" },
  contacts: { name: "required", businessName: "text", email: "email", phone: "text", projectType: "text", message: "required" },
};

export function validatePatch(data, schema) {
  const fail = message => { const error = new Error(message); error.statusCode = 400; throw error; };
  if (!data || typeof data !== "object" || Array.isArray(data)) fail("An update object is required");
  const patch = {};
  for (const [field, type] of Object.entries(schema)) {
    if (!Object.hasOwn(data, field)) continue;
    let value = data[field];
    if (["text", "required", "email"].includes(type)) {
      if (typeof value !== "string") fail(`${field} must be a string`);
      value = value.trim();
      if (type === "required" && !value) fail(`${field} is required`);
      if (type === "email") {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) fail("A valid email is required");
        value = value.toLowerCase();
      }
    }
    if (type === "boolean" && typeof value !== "boolean") fail(`${field} must be a boolean`);
    if (type === "list" && (!Array.isArray(value) || value.some(item => typeof item !== "string"))) fail(`${field} must be an array of strings`);
    if (["number", "rating"].includes(type) && (typeof value !== "number" || !Number.isFinite(value))) fail(`${field} must be a valid number`);
    if (type === "rating" && (value < 1 || value > 5)) fail("Rating must be between 1 and 5");
    if (type === "clientId" && value !== null) value = recordId(value);
    patch[field] = value;
  }
  if (!Object.keys(patch).length) fail("At least one editable field is required");
  return patch;
}
