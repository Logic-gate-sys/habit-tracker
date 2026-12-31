import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { env } from "../../env.ts";
import * as schema from "./schema.ts";

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: env.DATABASE_POOL_MAX,
  application_name: "habit-tracker-api",
  connectionTimeoutMillis: 5_000,
  idleTimeoutMillis: 30_000,
});
pool.on("error", (error) => console.error("Unexpected PostgreSQL pool error", error));

export const db = drizzle(pool, { schema });
export { schema };
