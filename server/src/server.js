import pool, { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import { seedBaseData } from "./seed.js";
import { startLeadScheduler } from "./services/lead-search.service.js";

async function start() {
  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a number between 1 and 65535");
  }
  if (!env.jwtSecret) throw new Error("JWT_SECRET is required in server/.env");

  await connectDatabase();
  console.log("[db] PostgreSQL connected");
  await seedBaseData();

  const { default: app } = await import("./app.js");
  const server = app.listen(port, () => {
    console.log(`[server] http://localhost:${port}`);
  });
  const stopLeadScheduler = startLeadScheduler();

  server.on("error", async error => {
    stopLeadScheduler();
    console.error("[server]", error.message);
    await pool.end();
    process.exitCode = 1;
  });

  const shutdown = () => {
    stopLeadScheduler();
    server.close(async () => {
      await pool.end();
      process.exitCode = 0;
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

start().catch(async error => {
  console.error("[startup]", error.message);
  await pool.end();
  process.exitCode = 1;
});
