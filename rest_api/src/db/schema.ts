import { index, pgEnum, pgTable, text, timestamp, doublePrecision, boolean, integer, uniqueIndex } from "drizzle-orm/pg-core";

export const frequencyEnum = pgEnum("FREQUENCY", ["DAILY", "WEEKLY", "MONTHLY", "OTHER"]);
export const badgeEnum = pgEnum("BADGE", ["JEDI", "MASTERY", "COLONEL", "JUNIOR", "AMATEUR"]);

export const users = pgTable("User", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  password: text("password").notNull(),
  userName: text("user_name").notNull(),
  firstName: text("f_name"),
  middleName: text("m_name"),
  lastName: text("l_name"),
  timeZone: text("time_zone"),
  createdAt: timestamp("created_at", { precision: 3, mode: "date" }).notNull().defaultNow(),
}, (t) => [uniqueIndex("User_email_key").on(t.email)]);

export const tags = pgTable("Tag", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade", onUpdate: "cascade" }),
  name: text("name").notNull(),
  color: text("color").notNull(),
  createdAt: timestamp("created_at", { precision: 3, mode: "date" }).notNull().defaultNow(),
}, (t) => [
  index("Tag_user_id_created_at_idx").on(t.userId, t.createdAt),
  uniqueIndex("Tag_user_id_name_key").on(t.userId, t.name),
]);

export const habits = pgTable("Habit", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade", onUpdate: "cascade" }),
  tagId: text("tag_id").notNull().references(() => tags.id, { onDelete: "cascade", onUpdate: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  frequency: frequencyEnum("frequency").notNull(),
  targetValue: doublePrecision("target_value").notNull(),
  unit: text("unit").notNull(),
  sleep: boolean("sleep").notNull().default(false),
  resCounter: integer("res_counter").notNull().default(0),
  goalReached: boolean("goal_reached").notNull().default(false),
  archived: boolean("archived").notNull().default(false),
  badge: badgeEnum("badge"),
  createdAt: timestamp("created_at", { precision: 3, mode: "date" }).notNull().defaultNow(),
}, (t) => [
  index("Habit_user_id_created_at_idx").on(t.userId, t.createdAt),
  index("Habit_tag_id_idx").on(t.tagId),
  index("Habit_user_id_archived_idx").on(t.userId, t.archived),
]);

export const logs = pgTable("Logs", {
  id: text("id").primaryKey(),
  habitId: text("habit_id").notNull().references(() => habits.id, { onDelete: "cascade", onUpdate: "cascade" }),
  value: text("value").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at", { precision: 3, mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { precision: 3, mode: "date" }),
}, (t) => [index("Logs_habit_id_created_at_idx").on(t.habitId, t.createdAt)]);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Tag = typeof tags.$inferSelect;
export type Habit = typeof habits.$inferSelect;
