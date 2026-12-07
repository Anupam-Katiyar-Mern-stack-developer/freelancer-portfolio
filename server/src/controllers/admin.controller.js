import { adminloginservice } from "../services/admin.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const adminlogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const result = await adminloginservice({ email, password });
  if (!result) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  return res.status(200).json(result);
});
