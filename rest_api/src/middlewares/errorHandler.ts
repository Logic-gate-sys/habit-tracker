import type { NextFunction, Request, Response } from "express";
import { Prisma } from "./../config/generated/prisma/client.ts";
import { isDev } from "../../env.ts";

export class APIError extends Error {
  constructor(
    message: string,
    public readonly status = 500,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "APIError";
  }
}

export function notFoundError(req: Request, _res: Response, next: NextFunction) {
  next(new APIError(`Route not found: ${req.method} ${req.originalUrl}`, 404, "NOT_FOUND"));
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (res.headersSent) return;

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return res.status(409).json({
        error: "Conflict",
        message: "A record with those unique details already exists.",
      });
    }
    if (error.code === "P2025") {
      return res.status(404).json({
        error: "Not found",
        message: "The requested record does not exist.",
      });
    }
  }

  const status = error instanceof APIError ? error.status : 500;
  const message = error instanceof APIError
    ? error.message
    : "An unexpected server error occurred.";

  if (status >= 500) console.error("API error:", error);

  return res.status(status).json({
    error: status >= 500 ? "Internal Server Error" : "Request Error",
    message,
    ...(error instanceof APIError && error.code ? { code: error.code } : {}),
    ...(isDev() && error instanceof Error ? { debug: error.message } : {}),
  });
}