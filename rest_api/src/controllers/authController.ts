import type { Request, Response, NextFunction } from "express";
import { prisma } from "../config/prisma.ts";
import { hashPassword, verifyPassword } from "../utils/passwords.ts";
import { generateToken } from "../utils/jwt.ts";

export async function signup(req: Request, res: Response, next: NextFunction) {
  try {
    const { userName, email, password, firstName, middleName, lastName } = req.body;
    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        user_name: userName,
        email,
        password: passwordHash,
        f_name: firstName,
        m_name: middleName,
        l_name: lastName,
      },
      select: {
        id: true,
        user_name: true,
        email: true,
        created_at: true,
      },
    });

    const token = await generateToken({
      id: user.id,
      username: user.user_name,
      email: user.email,
    });

    return res.status(201).json({
      success: true,
      message: "User Signup Successful",
      user,
      token,
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    // Keep the response identical for unknown email and incorrect password.
    if (!user || !(await verifyPassword(password, user.password))) {
      return res.status(401).json({
        error: "Invalid credentials",
        message: "Email or password is incorrect.",
      });
    }

    const token = await generateToken({
      id: user.id,
      username: user.user_name,
      email: user.email,
    });

    return res.status(200).json({
      success: true,
      message: "Login Successful",
      user: {
        id: user.id,
        username: user.user_name,
        email: user.email,
        created_at: user.created_at,
      },
      token,
    });
  } catch (error) {
    return next(error);
  }
}