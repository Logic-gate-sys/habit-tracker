import { z } from "zod";

const frequencySchema = z.preprocess(
  (value) => typeof value === "string" ? value.toUpperCase() : value,
  z.enum(["DAILY", "WEEKLY", "MONTHLY", "OTHER"]),
);

const colorSchema = z.string().regex(
  /^#(?:[\da-fA-F]{3}|[\da-fA-F]{4}|[\da-fA-F]{6}|[\da-fA-F]{8})$/,
  "Color must be a valid hexadecimal color",
);

export const createUserSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  userName: z.string().trim().min(3).max(50),
  password: z.string().min(12).max(72),
  firstName: z.string().trim().min(2).max(80).optional(),
  middleName: z.string().trim().min(2).max(80).optional(),
  lastName: z.string().trim().min(2).max(80).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(72),
});

export const createTagSchema = z.object({
  name: z.string().trim().min(1).max(50),
  color: colorSchema,
});

export const updateTagSchema = z.object({
  name: z.string().trim().min(1).max(50).optional(),
  color: colorSchema.optional(),
}).refine((value) => Object.keys(value).length > 0, "Provide at least one field to update");

const habitUnitSchema = z.string().trim().min(1).max(30);

export const createHabitSchema = z.object({
  tagId: z.string().uuid(),
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().max(1000).optional(),
  frequency: frequencySchema,
  targetValue: z.coerce.number().positive().finite(),
  unit: habitUnitSchema.optional(),
  uint: habitUnitSchema.optional(),
}).refine((value) => Boolean(value.unit || value.uint), {
  message: "A unit is required",
  path: ["unit"],
}).transform(({ uint, ...value }) => ({
  ...value,
  unit: value.unit ?? uint!,
}));

export const updateHabitSchema = z.object({
  tagId: z.string().uuid().optional(),
  title: z.string().trim().min(3).max(100).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  frequency: frequencySchema.optional(),
  targetValue: z.coerce.number().positive().finite().optional(),
  unit: habitUnitSchema.optional(),
  uint: habitUnitSchema.optional(),
}).refine((value) => Object.keys(value).length > 0, "Provide at least one field to update")
  .transform(({ uint, ...value }) => ({
    ...value,
    ...(value.unit || uint ? { unit: value.unit ?? uint } : {}),
  }));

export const paramSchema = z.object({
  id: z.string().uuid(),
});

export const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});