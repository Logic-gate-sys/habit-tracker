import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import { db, pool, schema } from "../../src/db/index.ts";
import { hashPassword } from "../../src/utils/passwords.ts";
import { generateToken } from "../../src/utils/jwt.ts";

export async function createTestUser(overrides: Record<string, any> = {}) {
  const rawpassword = overrides.password ?? "test-password-long-enough";
  const [newUser] = await db.insert(schema.users).values({
    id: randomUUID(),
    email: overrides.email ?? `user-${randomUUID()}@example.com`,
    userName: overrides.userName ?? `test-${randomUUID().slice(0, 8)}`,
    password: await hashPassword(rawpassword),
    firstName: overrides.firstName ?? "Test",
    lastName: overrides.lastName ?? "User",
  }).returning();
  const token = await generateToken({ id: newUser.id, email: newUser.email, username: newUser.userName });
  return { email: newUser.email, newUser, token, rawpassword };
}

export async function createTestTag(userId: string) {
  const [tag] = await db.insert(schema.tags).values({
    id: randomUUID(), userId, name: `Tag-${randomUUID()}`, color: "#aabbcc",
  }).returning();
  return { success: true, tag };
}

export async function createTestTagsBulk(userId: string, count = 40) {
  const rows = Array.from({ length: count }, () => ({
    id: randomUUID(), userId, name: `Tag-${randomUUID()}`, color: "#aabbcc",
  }));
  await db.insert(schema.tags).values(rows);
  return { success: true, count: rows.length };
}

export async function createTestHabit(userId: string, tagId: string) {
  const [newHabit] = await db.insert(schema.habits).values({
    id: randomUUID(), userId, tagId, title: "Daily Reading",
    description: "Read every day.", frequency: "DAILY", targetValue: 100, unit: "pages",
  }).returning();
  return { success: true, newHabit };
}

export async function createTestBulkHabit(userId: string, tagIds: string[]) {
  const rows = tagIds.slice(0, 5).map((tagId, index) => ({
    id: randomUUID(), userId, tagId, title: `Daily Reading ${index + 1}`,
    description: "Read every day.", frequency: "DAILY" as const, targetValue: 100, unit: "pages",
  }));
  if (rows.length) await db.insert(schema.habits).values(rows);
  return { success: true, count: rows.length };
}

export async function cleanupDB() {
  await db.execute(sql`TRUNCATE TABLE "Logs", "Habit", "Tag", "User" CASCADE`);
}

export async function closeTestDatabase() {
  await pool.end();
}
