import pool from "../src/config/database.js";
import { seedBaseData } from "../src/seed.js";
try { await seedBaseData(); }
catch (error) { console.error("[seed]", error.message); process.exitCode = 1; }
finally { await pool.end(); }
