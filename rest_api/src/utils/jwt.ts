import { SignJWT, jwtVerify } from "jose";
import { createSecretKey } from "node:crypto";
import { env } from "../../env.ts";

export interface JWT_Payload {
  id: string;
  username: string;
  email: string;
}

const secretKey = createSecretKey(env.JWT_SECRET, "utf8");

export async function generateToken(payload: JWT_Payload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime(env.JWT_EXPIRES_IN)
    .sign(secretKey);
}

export async function verifyToken(token: string): Promise<JWT_Payload> {
  const { payload } = await jwtVerify(token, secretKey, {
    algorithms: ["HS256"],
  });

  if (
    typeof payload.id !== "string" ||
    typeof payload.username !== "string" ||
    typeof payload.email !== "string"
  ) {
    throw new Error("Invalid token payload");
  }

  return {
    id: payload.id,
    username: payload.username,
    email: payload.email,
  };
}