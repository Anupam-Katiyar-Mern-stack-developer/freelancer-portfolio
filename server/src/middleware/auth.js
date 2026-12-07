import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Admin authentication required" });
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    if (!Number.isSafeInteger(payload.sub) || payload.sub < 1) return res.status(401).json({ message: "Please log in again" });
    if (payload.role !== "admin") return res.status(403).json({ message: "Admin access required" });
    req.admin = payload;
    next();
  } catch {
    return res.status(401).json({ message: "Session expired or invalid" });
  }
}
