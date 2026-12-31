import { generateToken, verifyToken, type JWT_Payload } from "../src/utils/jwt.ts";
import { hashPassword, verifyPassword } from "../src/utils/passwords.ts";
import { describe, expect, test } from "vitest";

describe("JWT functionality", () => {
  test("generates and verifies a token", async () => {
    const data: JWT_Payload = {
      id: "some-id",
      username: "testuser",
      email: "testuser@example.com",
    };

    const token = await generateToken(data);
    const payload = await verifyToken(token);

    expect(payload).toEqual(data);
  });

  test("rejects an invalid token", async () => {
    await expect(verifyToken("not-a-valid-token")).rejects.toThrow();
  });
});

describe("Password hashing and verification", () => {
  test("validates the correct password", async () => {
    const password = "eorodlfeor00w0r";
    const hash = await hashPassword(password);

    await expect(verifyPassword(password, hash)).resolves.toBe(true);
  });

  test("rejects an incorrect password", async () => {
    const hash = await hashPassword("se0r0e0r0e0r0r0er");

    await expect(verifyPassword("incorrect-password", hash)).resolves.toBe(false);
  });
});