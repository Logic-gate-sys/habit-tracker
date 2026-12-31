import { prisma } from "../config/prisma.ts";
import type { Request, Response, NextFunction } from "express";
import { APIError } from "../middlewares/errorHandler.ts";

export async function createHabit(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const { tagId, title, description, frequency, targetValue, unit } = req.body;

    const tag = await prisma.tag.findFirst({
      where: { id: tagId, user_id: userId },
      select: { id: true },
    });
    if (!tag) throw new APIError("Tag not found", 404, "TAG_NOT_FOUND");

    const habit = await prisma.habit.create({
      data: {
        user_id: userId,
        tag_id: tagId,
        title,
        description,
        frequency,
        target_value: targetValue,
        unit,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Habit created successfully",
      data: habit,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getHabits(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 12);
    const where = { user_id: userId };

    const [total, habits] = await prisma.$transaction([
      prisma.habit.count({ where }),
      prisma.habit.findMany({
        where,
        select: {
          id: true,
          tag_id: true,
          title: true,
          description: true,
          frequency: true,
          target_value: true,
          unit: true,
          sleep: true,
          res_counter: true,
          goal_reached: true,
          archived: true,
          badge: true,
          created_at: true,
        },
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
      data: habits,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateHabit(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const habitId = String(req.params.id);
    const existing = await prisma.habit.findFirst({
      where: { id: habitId, user_id: userId },
      select: { id: true },
    });
    if (!existing) throw new APIError("Habit not found", 404, "HABIT_NOT_FOUND");

    const { tagId, targetValue, ...fields } = req.body;
    const data: Record<string, unknown> = { ...fields };

    if (targetValue !== undefined) data.target_value = targetValue;
    if (tagId !== undefined) {
      const tag = await prisma.tag.findFirst({
        where: { id: tagId, user_id: userId },
        select: { id: true },
      });
      if (!tag) throw new APIError("Tag not found", 404, "TAG_NOT_FOUND");
      data.tag_id = tagId;
    }

    const habit = await prisma.habit.update({
      where: { id: habitId },
      data,
    });

    return res.status(200).json({
      success: true,
      message: "Habit updated successfully",
      data: habit,
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteHabit(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const habitId = String(req.params.id);
    const existing = await prisma.habit.findFirst({
      where: { id: habitId, user_id: userId },
      select: { id: true },
    });
    if (!existing) throw new APIError("Habit not found", 404, "HABIT_NOT_FOUND");

    await prisma.habit.delete({ where: { id: habitId } });
    return res.status(200).json({
      success: true,
      message: "Habit deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
}