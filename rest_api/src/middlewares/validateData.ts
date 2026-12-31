import type { Request, Response, NextFunction } from "express";
import { ZodError, type ZodType } from "zod";

function sendValidationError(res: Response, error: ZodError, label: string) {
  return res.status(400).json({
    error: label,
    details: error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    })),
  });
}

export function validateBody(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) return sendValidationError(res, result.error, "Invalid request body");
    req.body = result.data;
    return next();
  };
}

export function validateParams(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);
    if (!result.success) return sendValidationError(res, result.error, "Invalid route parameters");
    return next();
  };
}

export function validateQuery(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);
    if (!result.success) return sendValidationError(res, result.error, "Invalid query parameters");
    return next();
  };
}