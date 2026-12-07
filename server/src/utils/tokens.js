import crypto from "crypto";

export function createPlainToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString("hex");
}

export function hashToken(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function createProjectRef(prefix = "AKS") {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${year}-${suffix}`;
}
