import type { Request, Response, NextFunction } from "express";
import { ZodError, type ZodType } from "zod";

function sendValidationError(res: Response, error: ZodError) {
  return res.status(400).json({
    error: "Invalid Data schema provided",
    details: error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    })),
  });
}

export function validateBody(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) return sendValidationError(res, result.error);
    req.body = result.data;
    return next();
  };
}

export function validateParams(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);
    if (!result.success) return sendValidationError(res, result.error);
    return next();
  };
}

export function validateQuery(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);
    if (!result.success) return sendValidationError(res, result.error);
    return next();
  };
}