import { verifyToken } from "../utils/jwt.ts";
import type { Request, Response, NextFunction } from "express";

export async function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authorization = req.headers.authorization;
  const match = authorization?.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return res.status(401).json({
      message: "Access Denied: No valid bearer token provided",
    });
  }

  try {
    const payload = await verifyToken(match[1]);
    if (!payload.id || !payload.username) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    req.user = {
      id: payload.id,
      username: payload.username,
      email: payload.email,
    };
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}