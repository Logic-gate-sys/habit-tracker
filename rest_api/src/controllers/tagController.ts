import { prisma } from "../config/prisma.ts";
import type { Request, Response, NextFunction } from "express";
import { APIError } from "../middlewares/errorHandler.ts";

export async function getTags(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 12);
    const where = { user_id: userId };

    const [total, tags] = await prisma.$transaction([
      prisma.tag.count({ where }),
      prisma.tag.findMany({
        where,
        select: { id: true, name: true, color: true, created_at: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { created_at: "desc" },
      }),
    ]);

    return res.status(200).json({
      success: true,
      total,
      limit,
      page,
      pages: Math.ceil(total / limit),
      data: tags,
    });
  } catch (error) {
    return next(error);
  }
}

export async function createTag(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const { name, color } = req.body;
    const tag = await prisma.tag.create({
      data: { user_id: userId, name, color },
    });

    return res.status(201).json({
      success: true,
      message: "Tag created successfully",
      data: tag,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateTag(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const tagId = String(req.params.id);
    const existing = await prisma.tag.findFirst({
      where: { id: tagId, user_id: userId },
      select: { id: true },
    });

    if (!existing) throw new APIError("Tag not found", 404, "TAG_NOT_FOUND");

    const tag = await prisma.tag.update({
      where: { id: tagId },
      data: req.body,
    });

    return res.status(200).json({ success: true, data: tag });
  } catch (error) {
    return next(error);
  }
}

export async function deleteTag(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const tagId = String(req.params.id);
    const existing = await prisma.tag.findFirst({
      where: { id: tagId, user_id: userId },
      select: { id: true },
    });

    if (!existing) throw new APIError("Tag not found", 404, "TAG_NOT_FOUND");

    const linkedHabits = await prisma.habit.count({ where: { tag_id: tagId, user_id: userId } });
    if (linkedHabits > 0) {
      throw new APIError("Move or delete this tag's habits before deleting the tag", 409, "TAG_IN_USE");
    }

    await prisma.tag.delete({ where: { id: tagId } });
    return res.status(200).json({ success: true, message: "Tag deleted successfully" });
  } catch (error) {
    return next(error);
  }
}