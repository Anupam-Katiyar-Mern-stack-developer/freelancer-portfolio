import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/database.js";
import { env } from "../config/env.js";

export async function adminloginservice({ email, password }) {
  const result = await pool.query(
    `SELECT "_id", "name", "email", "passwordHash", "role"
     FROM "admins"
     WHERE "email" = $1
     LIMIT 1`,
    [email.trim().toLowerCase()],
  );

  const admin = result.rows[0];
  if (!admin || admin.role !== "admin" || !(await bcrypt.compare(password, admin.passwordHash))) {
    return null;
  }

  const token = jwt.sign(
    { sub: admin._id, email: admin.email, name: admin.name, role: admin.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  );

  return {
    token,
    admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
  };
}
