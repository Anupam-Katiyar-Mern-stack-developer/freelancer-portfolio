import bcrypt from "bcryptjs";
import pool from "../config/database.js";
import { adminloginservice } from './admin.service.js';

export const login = async ({ body = {} }) => {
  if (typeof body.email !== 'string' || !body.email.trim() || typeof body.password !== 'string' || !body.password) {
    return { status: 400, body: { message: 'Email and password are required' } };
  }
  const result = await adminloginservice(body);
  return result
    ? { status: 200, body: result }
    : { status: 401, body: { message: 'Invalid email or password' } };
};

export const getMe = async ({ admin }) => {
  const result = await pool.query('SELECT "_id", "_id" AS id, name, email, role FROM admins WHERE "_id" = $1', [admin.sub]);
  if (!result.rowCount) return { status: 401, body: { message: "Admin no longer exists" } };
  return { status: 200, body: { admin: result.rows[0] } };
};

export const register = async ({ body = {} }) => {
  const { name, email, password } = body;
  if (typeof name !== "string" || !name.trim() || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return { status: 400, body: { message: "Valid name and email are required" } };
  }
  if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    return { status: 400, body: { message: "Password must be at least 8 characters and at most 72 bytes" } };
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const result = await pool.query(
    `INSERT INTO admins (name, email, "passwordHash", role, "createdAt", "updatedAt")
     VALUES ($1, $2, $3, 'admin', NOW(), NOW())
     RETURNING "_id", "_id" AS id, name, email, role`,
    [name.trim(), email.trim().toLowerCase(), passwordHash],
  );
  return { status: 201, body: { admin: result.rows[0] } };
};
