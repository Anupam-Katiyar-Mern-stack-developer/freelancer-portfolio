import pg from "pg";
import "./env.js";

const connectionSettings = {
  ...(process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        host: process.env.PGHOST || "localhost",
        port: Number(process.env.PGPORT || 5432),
        user: process.env.PGUSER || "postgres",
        password: process.env.PGPASSWORD,
        database: process.env.PGDATABASE || "anukode_studio",
        ssl: {
          rejectUnauthorized: false,
        },
      }),
};

const pool = new pg.Pool({
  ...connectionSettings,
  max: 10,
  connectionTimeoutMillis: 5000,
});

export default pool;

export async function connectDatabase() {
  await pool.query("SELECT 1");
}

export async function createDatabase() {
  const connection = {
    ...connectionSettings,
    database: "postgres",
    connectionTimeoutMillis: 5000,
  };
  let databaseName = process.env.PGDATABASE || "anukode_studio";
  if (connection.connectionString) {
    const url = new URL(connection.connectionString);
    databaseName = decodeURIComponent(url.pathname.slice(1));
    url.pathname = "/postgres";
    connection.connectionString = url.toString();
  }
  if (!databaseName) throw new Error("Database name is required");
  const client = new pg.Client(connection);
  try {
    await client.connect();
    const exists = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [databaseName],
    );
    if (!exists.rowCount)
      await client.query(
        `CREATE DATABASE "${databaseName.replaceAll('"', '""')}"`,
      );
    console.log(`[db] Database ready: ${databaseName}`);
  } finally {
    await client.end();
  }
}

pool.on("error", (error) => {
  console.error("[db] Idle connection error:", error.message);
});
