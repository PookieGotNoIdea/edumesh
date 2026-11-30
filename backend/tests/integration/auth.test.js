import { env } from "../../src/config/env.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import request from "supertest";
import bcrypt from "bcryptjs";

import app from "../../src/app.js";
import prisma from "../../src/config/database.js";

test("Authentication integration lifecycle", async () => {
  const email = `test.${randomUUID()}@example.com`;
  const password = "EduMeshTest#2026";
  const agent = request.agent(app);

  try {
    // 1. Reject invalid registration
    const invalidRegistration = await agent
      .post("/api/auth/register")
      .set("Origin", env.FRONTEND_URL)
      .send({
        name: "Test Student",
        email: "invalid-email",
        password: "123",
      });

    assert.equal(invalidRegistration.status, 400);

    // 2. Register a student
    const registration = await agent
      .post("/api/auth/register")
      .set("Origin", env.FRONTEND_URL)
      .send({
        name: "Integration Test Student",
        email,
        password,
      });

    assert.equal(registration.status, 201);
    assert.equal(registration.body.user.role, "STUDENT");
    assert.equal(registration.body.user.email, email);
    assert.equal("passwordHash" in registration.body.user, false);
    assert.equal("token" in registration.body, false);

    const cookie = registration.headers["set-cookie"]?.join(";") ?? "";
    assert.match(cookie, /edumesh_token=/);
    assert.match(cookie, /HttpOnly/i);

    // 3. Verify password is hashed in the database
    const storedUser = await prisma.user.findUnique({
      where: { email },
    });

    assert.ok(storedUser);
    assert.notEqual(storedUser.passwordHash, password);
    assert.equal(
      await bcrypt.compare(password, storedUser.passwordHash),
      true
    );

    // 4. Reject duplicate registration
    const duplicate = await agent
      .post("/api/auth/register")
      .set("Origin", env.FRONTEND_URL)
      .send({
        name: "Integration Test Student",
        email,
        password,
      });

    assert.equal(duplicate.status, 409);

    // 5. Reject incorrect password
    const incorrectLogin = await agent
      .post("/api/auth/login")
      .set("Origin", env.FRONTEND_URL)
      .send({
        email,
        password: "WrongPassword#2026",
      });

    assert.equal(incorrectLogin.status, 401);

    // 6. Login successfully
    const login = await agent
      .post("/api/auth/login")
      .set("Origin", env.FRONTEND_URL)
      .send({ email, password });

    assert.equal(login.status, 200);
    assert.equal(login.body.user.email, email);

    // 7. Restore authenticated session
    const currentUser = await agent.get("/api/auth/me");

    assert.equal(currentUser.status, 200);
    assert.equal(currentUser.body.user.email, email);

    // 8. Logout
    const logout = await agent
  .post("/api/auth/logout")
  .set("Origin", env.FRONTEND_URL);

    assert.equal(logout.status, 200);

    // 9. Reject access after logout
    const afterLogout = await agent.get("/api/auth/me");

    assert.equal(afterLogout.status, 401);

    console.log("All authentication lifecycle assertions passed.");
  } finally {
    // Remove the temporary test account
    await prisma.user.deleteMany({
      where: { email },
    });

    await prisma.$disconnect();
  }
});
