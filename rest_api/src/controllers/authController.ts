import type { Request, Response, NextFunction } from "express";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db, schema } from "../db/index.ts";
import { hashPassword, verifyPassword } from "../utils/passwords.ts";
import { generateToken } from "../utils/jwt.ts";

export async function signup(req: Request, res: Response, next: NextFunction) {
  try {
    const { userName, email, password, firstName, middleName, lastName } = req.body;
    const [user] = await db.insert(schema.users).values({
      id: randomUUID(), userName, email, password: await hashPassword(password),
      firstName, middleName, lastName,
    }).returning({
      id: schema.users.id, user_name: schema.users.userName,
      email: schema.users.email, created_at: schema.users.createdAt,
    });
    const token = await generateToken({ id: user.id, username: user.user_name, email: user.email });
    return res.status(201).json({ success: true, message: "User Signup Successful", user, token });
  } catch (error) { return next(error); }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;
    const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
    if (!user || !(await verifyPassword(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials", message: "Email or password is incorrect." });
    }
    const token = await generateToken({ id: user.id, username: user.userName, email: user.email });
    return res.status(200).json({
      success: true, message: "Login Successful",
      user: { id: user.id, username: user.userName, email: user.email, created_at: user.createdAt },
      token,
    });
  } catch (error) { return next(error); }
}
