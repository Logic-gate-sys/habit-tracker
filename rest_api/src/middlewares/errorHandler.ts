import type { NextFunction, Request, Response } from "express";
import { isDev } from "../../env.ts";

export class APIError extends Error {
  constructor(message: string, public readonly status = 500, public readonly code?: string) {
    super(message);
    this.name = "APIError";
  }
}
export function notFoundError(req: Request, _res: Response, next: NextFunction) {
  next(new APIError(`Route not found: ${req.method} ${req.originalUrl}`, 404, "NOT_FOUND"));
}
export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (res.headersSent) return;

  // DrizzleQueryError wraps the underlying PostgreSQL error in its cause property.
  let databaseError = error as { code?: string; cause?: unknown };
  for (let depth = 0; depth < 3 && !databaseError.code && databaseError.cause; depth++) {
    databaseError = databaseError.cause as { code?: string; cause?: unknown };
  }
  if (databaseError?.code === "23505") {
    return res.status(409).json({ error: "Conflict", message: "A record with those unique details already exists." });
  }
  if (databaseError?.code === "23503") {
    return res.status(409).json({ error: "Conflict", message: "The related record does not exist or is still in use." });
  }

  const status = error instanceof APIError ? error.status : 500;
  const message = error instanceof APIError ? error.message : "An unexpected server error occurred.";
  if (status >= 500) console.error("API error:", error);
  return res.status(status).json({
    error: status >= 500 ? "Internal Server Error" : "Request Error",
    message,
    ...(error instanceof APIError && error.code ? { code: error.code } : {}),
    ...(isDev() && error instanceof Error ? { debug: error.message } : {}),
  });
}
