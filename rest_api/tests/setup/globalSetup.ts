import { sql } from "drizzle-orm";
import { db, pool } from "../../src/db/index.ts";
import { env } from "../../env.ts";

function assertDedicatedTestDatabase() {
  if (env.APP_STAGE !== "test") throw new Error("Refusing to reset the database unless APP_STAGE=test.");
  const databaseName = new URL(env.DATABASE_URL).pathname.slice(1);
  if (!databaseName.endsWith("_test")) throw new Error("Refusing to reset a database whose name does not end in _test.");
}
export async function setup() {
  assertDedicatedTestDatabase();
  await db.execute(sql`TRUNCATE TABLE "Logs", "Habit", "Tag", "User" CASCADE`);
}
export async function teardown() {
  await pool.end();
}
