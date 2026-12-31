import type { Request, Response, NextFunction } from "express";
import { and, count, desc, eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db, schema } from "../db/index.ts";
import { APIError } from "../middlewares/errorHandler.ts";

const habitResponse = {
  id: schema.habits.id, user_id: schema.habits.userId, tag_id: schema.habits.tagId,
  title: schema.habits.title, description: schema.habits.description,
  frequency: schema.habits.frequency, target_value: schema.habits.targetValue,
  unit: schema.habits.unit, sleep: schema.habits.sleep, res_counter: schema.habits.resCounter,
  goal_reached: schema.habits.goalReached, archived: schema.habits.archived,
  badge: schema.habits.badge, created_at: schema.habits.createdAt,
};

export async function createHabit(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const { tagId, title, description, frequency, targetValue, unit } = req.body;
    const [tag] = await db.select({ id: schema.tags.id }).from(schema.tags)
      .where(and(eq(schema.tags.id, tagId), eq(schema.tags.userId, userId))).limit(1);
    if (!tag) throw new APIError("Tag not found", 404, "TAG_NOT_FOUND");
    const [habit] = await db.insert(schema.habits).values({
      id: randomUUID(), userId, tagId, title, description, frequency, targetValue, unit,
    }).returning(habitResponse);
    return res.status(201).json({ success: true, message: "Habit created successfully", data: habit });
  } catch (error) { return next(error); }
}

export async function getHabits(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 12);
    const where = eq(schema.habits.userId, userId);
    const [[totalRow], habits] = await Promise.all([
      db.select({ total: count() }).from(schema.habits).where(where),
      db.select(habitResponse).from(schema.habits).where(where)
        .orderBy(desc(schema.habits.createdAt)).limit(limit).offset((page - 1) * limit),
    ]);
    const total = Number(totalRow?.total ?? 0);
    return res.status(200).json({ success: true, total, limit, page, pages: Math.ceil(total / limit), data: habits });
  } catch (error) { return next(error); }
}

export async function updateHabit(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const habitId = String(req.params.id);
    const [existing] = await db.select({ id: schema.habits.id }).from(schema.habits)
      .where(and(eq(schema.habits.id, habitId), eq(schema.habits.userId, userId))).limit(1);
    if (!existing) throw new APIError("Habit not found", 404, "HABIT_NOT_FOUND");
    const { tagId, targetValue, ...fields } = req.body;
    const data: Partial<typeof schema.habits.$inferInsert> = { ...fields };
    if (targetValue !== undefined) data.targetValue = targetValue;
    if (tagId !== undefined) {
      const [tag] = await db.select({ id: schema.tags.id }).from(schema.tags)
        .where(and(eq(schema.tags.id, tagId), eq(schema.tags.userId, userId))).limit(1);
      if (!tag) throw new APIError("Tag not found", 404, "TAG_NOT_FOUND");
      data.tagId = tagId;
    }
    const [habit] = await db.update(schema.habits).set(data)
      .where(eq(schema.habits.id, habitId)).returning(habitResponse);
    return res.status(200).json({ success: true, message: "Habit updated successfully", data: habit });
  } catch (error) { return next(error); }
}

export async function deleteHabit(req: Request, res: Response, next: NextFunction) {
  try {
    const [deleted] = await db.delete(schema.habits).where(
      and(eq(schema.habits.id, String(req.params.id)), eq(schema.habits.userId, req.user!.id)),
    ).returning({ id: schema.habits.id });
    if (!deleted) throw new APIError("Habit not found", 404, "HABIT_NOT_FOUND");
    return res.status(200).json({ success: true, message: "Habit deleted successfully" });
  } catch (error) { return next(error); }
}
