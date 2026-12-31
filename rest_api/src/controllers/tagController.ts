import type { Request, Response, NextFunction } from "express";
import { and, count, desc, eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db, schema } from "../db/index.ts";
import { APIError } from "../middlewares/errorHandler.ts";

const tagResponse = {
  id: schema.tags.id, user_id: schema.tags.userId, name: schema.tags.name,
  color: schema.tags.color, created_at: schema.tags.createdAt,
};

export async function getTags(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 12);
    const where = eq(schema.tags.userId, userId);
    const [[totalRow], tags] = await Promise.all([
      db.select({ total: count() }).from(schema.tags).where(where),
      db.select(tagResponse).from(schema.tags).where(where)
        .orderBy(desc(schema.tags.createdAt)).limit(limit).offset((page - 1) * limit),
    ]);
    const total = Number(totalRow?.total ?? 0);
    return res.status(200).json({ success: true, total, limit, page, pages: Math.ceil(total / limit), data: tags });
  } catch (error) { return next(error); }
}

export async function createTag(req: Request, res: Response, next: NextFunction) {
  try {
    const [tag] = await db.insert(schema.tags).values({
      id: randomUUID(), userId: req.user!.id, name: req.body.name, color: req.body.color,
    }).returning(tagResponse);
    return res.status(201).json({ success: true, message: "Tag created successfully", data: tag });
  } catch (error) { return next(error); }
}

export async function updateTag(req: Request, res: Response, next: NextFunction) {
  try {
    const [tag] = await db.update(schema.tags).set(req.body).where(
      and(eq(schema.tags.id, String(req.params.id)), eq(schema.tags.userId, req.user!.id)),
    ).returning(tagResponse);
    if (!tag) throw new APIError("Tag not found", 404, "TAG_NOT_FOUND");
    return res.status(200).json({ success: true, data: tag });
  } catch (error) { return next(error); }
}

export async function deleteTag(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const tagId = String(req.params.id);
    const [linked] = await db.select({ total: count() }).from(schema.habits)
      .where(and(eq(schema.habits.tagId, tagId), eq(schema.habits.userId, userId)));
    if (Number(linked?.total ?? 0) > 0) {
      throw new APIError("Move or delete this tag's habits before deleting the tag", 409, "TAG_IN_USE");
    }
    const [deleted] = await db.delete(schema.tags).where(
      and(eq(schema.tags.id, tagId), eq(schema.tags.userId, userId)),
    ).returning({ id: schema.tags.id });
    if (!deleted) throw new APIError("Tag not found", 404, "TAG_NOT_FOUND");
    return res.status(200).json({ success: true, message: "Tag deleted successfully" });
  } catch (error) { return next(error); }
}
