import bcrypt from "bcryptjs";
import pool from "./config/database.js";
import { env } from "./config/env.js";

export async function seedBaseData() {
  if (!env.adminEmail || !env.adminPassword) throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required in server/.env");
  const email = env.adminEmail.trim().toLowerCase();
  const existing = await pool.query('SELECT "_id" FROM admins WHERE email = $1', [email]);
  if (existing.rowCount === 0) {
    const passwordHash = await bcrypt.hash(env.adminPassword, 12);
    await pool.query(
      `INSERT INTO admins (name, email, "passwordHash", role, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, 'admin', NOW(), NOW()) ON CONFLICT (email) DO NOTHING`,
      [env.adminName, email, passwordHash],
    );
    console.log("[seed] Admin account ready");
  }
  await pool.query(
    `INSERT INTO site_settings ("key", "createdAt", "updatedAt")
     VALUES ('main', NOW(), NOW()) ON CONFLICT ("key") DO NOTHING`,
  );
}
