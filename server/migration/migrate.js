import { existsSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import dotenv from "dotenv";

export function runMigration() {
  const configuration = dotenv.config({
    path: fileURLToPath(new URL("../.env", import.meta.url)),
    quiet: true,
  });
  if (configuration.error && configuration.error.code !== 'ENOENT') throw new Error("Cannot read server/.env");

  const settings = { ...configuration.parsed, ...process.env };
  if (settings.DATABASE_URL) {
    const url = new URL(settings.DATABASE_URL);
    if (!["postgres:", "postgresql:"].includes(url.protocol)) throw new Error("DATABASE_URL must be a PostgreSQL URL");
    Object.assign(settings, {
      PGHOST: url.hostname,
      PGPORT: url.port || "5432",
      PGUSER: decodeURIComponent(url.username),
      PGPASSWORD: decodeURIComponent(url.password),
      PGDATABASE: decodeURIComponent(url.pathname.slice(1)),
    });
    if (url.searchParams.has("sslmode")) settings.PGSSLMODE = url.searchParams.get("sslmode");
  }
  settings.PGHOST ||= "localhost";
  settings.PGPORT ||= "5432";
  settings.PGUSER ||= "postgres";
  settings.PGDATABASE ||= "anukode_studio";
  settings.PGCONNECT_TIMEOUT ||= "10";

  const windowsPsql = "C:/Program Files/PostgreSQL/18/bin/psql.exe";
  const executable = settings.PSQL_PATH || (existsSync(windowsPsql) ? windowsPsql : "psql");
  const sqlDirectory = new URL("../sql/", import.meta.url);
  const sqlFiles = readdirSync(sqlDirectory).filter(name => /^\d+.*\.sql$/.test(name)).sort();
  if (!sqlFiles.length) throw new Error("SQL migration files are missing");

  const execute = args => {
    // Password stays in the environment; no shell or command-line credentials.
    const result = spawnSync(executable, ["-X", "-w", "-v", "ON_ERROR_STOP=1", ...args], {
      env: settings, encoding: "utf8", timeout: 60000, windowsHide: true,
    });
    if (result.error) throw new Error(`Cannot run psql: ${result.error.message}. Set PSQL_PATH if needed.`);
    if (result.status !== 0) throw new Error(result.stderr.trim() || "Migration failed");
    return result.stdout;
  };

  // The SQL file supplies BEGIN/COMMIT and creates missing tables only.
  for (const name of sqlFiles) {
    execute(["-f", fileURLToPath(new URL(name, sqlDirectory))]);
    console.log(`[migration] applied: ${name}`);
  }
  const tables = execute(["-tAc", "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name"])
    .trim().split(/\r?\n/).filter(Boolean);
  console.log(`[migration] SQL executed successfully in ${settings.PGDATABASE}`);
  console.log(`[migration] tables: ${tables.join(", ")}`);
  return { database: settings.PGDATABASE, tables };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { runMigration(); }
  catch (error) { console.error(`[migration] ${error.message}`); process.exitCode = 1; }
}
