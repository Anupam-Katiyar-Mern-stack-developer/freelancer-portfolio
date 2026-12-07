import pool, { createDatabase } from "../src/config/database.js";
try { await createDatabase(); }
catch (error) { console.error("[db]", error.message); process.exitCode = 1; }
finally { await pool.end(); }
