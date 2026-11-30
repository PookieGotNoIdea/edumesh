import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import request from "supertest";

import app from "../../src/app.js";
import prisma from "../../src/config/database.js";
import { env } from "../../src/config/env.js";

test("User profile access and update", async () => {
  const email = `profile.${randomUUID()}@example.com`;
  const password = "EduMeshTest#2026";
  const agent = request.agent(app);

  try {
    // Register a test student
    const registration = await agent
      .post("/api/auth/register")
      .set("Origin", env.FRONTEND_URL)
      .send({
        name: "Profile Test Student",
        email,
        password,
      });

    assert.equal(registration.status, 201);

    // Reject unauthenticated profile access
    const unauthenticated = await request(app).get("/api/users/me");
    assert.equal(unauthenticated.status, 401);

    // Fetch own profile
    const profile = await agent.get("/api/users/me");

    assert.equal(profile.status, 200);
    assert.equal(profile.body.user.email, email);
    assert.equal(profile.body.user.role, "STUDENT");
    assert.equal("passwordHash" in profile.body.user, false);

    // Update profile name
    const updated = await agent
      .patch("/api/users/me")
      .set("Origin", env.FRONTEND_URL)
      .send({ name: "Updated Student" });

    assert.equal(updated.status, 200);
    assert.equal(updated.body.user.name, "Updated Student");

    // Reject attempts to change role
    const roleEscalation = await agent
      .patch("/api/users/me")
      .set("Origin", env.FRONTEND_URL)
      .send({ role: "MODERATOR" });

    assert.equal(roleEscalation.status, 400);

    // Verify role remains unchanged in database
    const storedUser = await prisma.user.findUnique({
      where: { email },
    });

    assert.equal(storedUser.role, "STUDENT");
    assert.equal(storedUser.name, "Updated Student");

    // Reject empty updates
    const emptyUpdate = await agent
      .patch("/api/users/me")
      .set("Origin", env.FRONTEND_URL)
      .send({});

    assert.equal(emptyUpdate.status, 400);

    console.log("All user profile assertions passed.");
  } finally {
    await prisma.user.deleteMany({ where: { email } });
    await prisma.$disconnect();
  }
});
