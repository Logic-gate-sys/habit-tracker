import request from "supertest";
import { app } from "../src/server.ts";
import { afterEach, describe, expect, test } from "vitest";
import { cleanupDB, createTestUser } from "./helpers/testHelpers.ts";

describe("Signup and login", () => {
  describe("POST /api/auth/signup", () => {
    afterEach(async () => cleanupDB());

    test("creates an account with valid details", async () => {
      const response = await request(app)
        .post("/api/auth/signup")
        .send({
          userName: "milky-soros",
          email: "someone@example.com",
          password: "soe90503000305030030340lsldll",
          firstName: "John",
          middleName: "Culema",
          lastName: "Doe",
        })
        .expect(201);

      expect(response.body).toHaveProperty("success", true);
      expect(response.body).toHaveProperty("token");
      expect(response.body.user).not.toHaveProperty("password");
    });

    test("rejects invalid signup details", async () => {
      const response = await request(app)
        .post("/api/auth/signup")
        .send({
          userName: "milky-soros",
          email: "someone@example.com",
          password: "short",
        })
        .expect(400);

      expect(response.body).toHaveProperty("error", "Invalid Data schema provided");
    });

    test("does not create duplicate accounts", async () => {
      await createTestUser({ email: "duplicate@example.com" } as never);
      await request(app)
        .post("/api/auth/signup")
        .send({
          userName: "another-user",
          email: "duplicate@example.com",
          password: "a-long-enough-password",
        })
        .expect(409);
    });
  });

  describe("POST /api/auth/login", () => {
    afterEach(async () => cleanupDB());

    test("logs in a registered user", async () => {
      const { rawpassword, email } = (await createTestUser()) ?? {};
      const response = await request(app)
        .post("/api/auth/login")
        .send({ email, password: rawpassword })
        .expect(200);

      expect(response.body).toHaveProperty("token");
    });

    test("returns the same generic error for unknown users and wrong passwords", async () => {
      await createTestUser({ email: "known@example.com" } as never);

      const unknownUser = await request(app)
        .post("/api/auth/login")
        .send({ email: "unknown@example.com", password: "some-long-password" })
        .expect(401);

      const wrongPassword = await request(app)
        .post("/api/auth/login")
        .send({ email: "known@example.com", password: "some-long-password" })
        .expect(401);

      expect(unknownUser.body).toEqual(wrongPassword.body);
      expect(unknownUser.body).toHaveProperty("error", "Invalid credentials");
    });
  });
});