import { app } from "./server.ts";
import { env } from "../env.ts";
import { pool } from "./db/index.ts";

const server = app.listen(env.PORT, env.HOST, () => {
  console.info(`Habit Tracker API listening on ${env.HOST}:${env.PORT}`);
});

let shuttingDown = false;
async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.info(`Received ${signal}; shutting down gracefully`);
  server.close(async (error) => {
    try {
      await pool.end();
      process.exit(error ? 1 : 0);
    } catch (disconnectError) {
      console.error("Failed to disconnect from PostgreSQL", disconnectError);
      process.exit(1);
    }
  });
  setTimeout(() => {
    console.error("Graceful shutdown timed out");
    process.exit(1);
  }, 10_000).unref();
}
process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
