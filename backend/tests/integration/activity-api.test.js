
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import request from "supertest";

import app from "../../src/app.js";
import prisma from "../../src/config/database.js";
import { env } from "../../src/config/env.js";

test("Activity API access, authorization and pagination", async () => {
  const id = randomUUID();
  const password = "EduMeshTest#2026";

  const firstEmail = `activity-api-one.${id}@example.com`;
  const secondEmail = `activity-api-two.${id}@example.com`;
  const moderatorEmail = `activity-api-mod.${id}@example.com`;

  const firstAgent = request.agent(app);
  const secondAgent = request.agent(app);
  const moderatorAgent = request.agent(app);

  const userIds = [];
  const testActivityIds = [];

  try {
    // Register first student
    const firstRegistration = await firstAgent
      .post("/api/auth/register")
      .set("Origin", env.FRONTEND_URL)
      .send({
        name: "Activity API Student One",
        email: firstEmail,
        password,
      });

    assert.equal(firstRegistration.status, 201);

    // Register second student
    const secondRegistration = await secondAgent
      .post("/api/auth/register")
      .set("Origin", env.FRONTEND_URL)
      .send({
        name: "Activity API Student Two",
        email: secondEmail,
        password,
      });

    assert.equal(secondRegistration.status, 201);

    const firstUser = await prisma.user.findUnique({
      where: { email: firstEmail },
    });

    const secondUser = await prisma.user.findUnique({
      where: { email: secondEmail },
    });

    userIds.push(firstUser.id, secondUser.id);

    // Create moderator directly for testing
    const passwordHash = await bcrypt.hash(password, 12);

    const moderator = await prisma.user.create({
      data: {
        name: "Activity API Moderator",
        email: moderatorEmail,
        passwordHash,
        role: "MODERATOR",
      },
    });

    userIds.push(moderator.id);

    // Log in moderator
    const moderatorLogin = await moderatorAgent
      .post("/api/auth/login")
      .set("Origin", env.FRONTEND_URL)
      .send({
        email: moderatorEmail,
        password,
      });

    assert.equal(moderatorLogin.status, 200);

    // Create additional activities for first student
    const firstActivity = await prisma.activity.create({
      data: {
        actorId: firstUser.id,
        type: "TOPIC_COMPLETED",
        message: `Completed test topic ${id}`,
        metadata: {
          topicId: `topic-${id}`,
        },
      },
    });

    const secondActivity = await prisma.activity.create({
      data: {
        actorId: firstUser.id,
        type: "RESOURCE_SUBMITTED",
        message: `Submitted test resource ${id}`,
        metadata: {
          resourceId: `resource-${id}`,
        },
      },
    });

    testActivityIds.push(firstActivity.id, secondActivity.id);

    // 1. Reject unauthenticated student activity access
    const unauthenticatedMine = await request(app)
      .get("/api/activities/mine");

    assert.equal(unauthenticatedMine.status, 401);

    // 2. Reject unauthenticated moderator activity access
    const unauthenticatedAll = await request(app)
      .get("/api/activities");

    assert.equal(unauthenticatedAll.status, 401);

    // 3. Student retrieves own activities
    const studentActivities = await firstAgent
      .get("/api/activities/mine");

    assert.equal(studentActivities.status, 200);
    assert.equal(studentActivities.body.success, true);

    const studentData = studentActivities.body.data;

    assert.equal(studentData.pagination.page, 1);
    assert.equal(studentData.pagination.limit, 10);
    assert.equal(studentData.pagination.total, 3);

    assert.ok(
      studentData.activities.every(
        (activity) => activity.actorId === firstUser.id
      )
    );

    // 4. Student cannot access another student's activities
    const secondStudentActivities = await secondAgent
      .get("/api/activities/mine");

    assert.equal(secondStudentActivities.status, 200);
    assert.equal(secondStudentActivities.body.data.pagination.total, 1);

    assert.ok(
      secondStudentActivities.body.data.activities.every(
        (activity) => activity.actorId === secondUser.id
      )
    );

    // 5. Student cannot access platform-wide activity feed
    const studentModeratorFeed = await firstAgent
      .get("/api/activities");

    assert.equal(studentModeratorFeed.status, 403);

    // 6. Moderator cannot access student-only activity endpoint
    const moderatorStudentFeed = await moderatorAgent
      .get("/api/activities/mine");

    assert.equal(moderatorStudentFeed.status, 403);

    // 7. Moderator retrieves platform-wide activities
    const moderatorActivities = await moderatorAgent
      .get("/api/activities");

    assert.equal(moderatorActivities.status, 200);
    assert.equal(moderatorActivities.body.success, true);

    const moderatorData = moderatorActivities.body.data;

    assert.equal(moderatorData.pagination.page, 1);
    assert.equal(moderatorData.pagination.limit, 10);

    const retrievedIds = moderatorData.activities.map(
      (activity) => activity.id
    );

    assert.ok(retrievedIds.includes(firstActivity.id));
    assert.ok(retrievedIds.includes(secondActivity.id));

    // Verify moderator feed includes actor information
    const retrievedActivity = moderatorData.activities.find(
      (activity) => activity.id === firstActivity.id
    );

    assert.equal(retrievedActivity.actor.id, firstUser.id);
    assert.equal(retrievedActivity.actor.name, firstUser.name);
    assert.equal(retrievedActivity.actor.role, "STUDENT");

    // 8. Verify pagination
    const firstPage = await firstAgent
      .get("/api/activities/mine?page=1&limit=1");

    const secondPage = await firstAgent
      .get("/api/activities/mine?page=2&limit=1");

    assert.equal(firstPage.status, 200);
    assert.equal(secondPage.status, 200);

    assert.equal(firstPage.body.data.activities.length, 1);
    assert.equal(secondPage.body.data.activities.length, 1);

    assert.notEqual(
      firstPage.body.data.activities[0].id,
      secondPage.body.data.activities[0].id
    );

    assert.equal(firstPage.body.data.pagination.totalPages, 3);

    // 9. Reject invalid pagination parameters
    const invalidPagination = await firstAgent
      .get("/api/activities/mine?page=0&limit=51");

    assert.equal(invalidPagination.status, 400);

    console.log("All Activity API assertions passed.");
  } finally {
    if (userIds.length > 0) {
      await prisma.activity.deleteMany({
        where: {
          actorId: { in: userIds },
        },
      });

      await prisma.user.deleteMany({
        where: {
          id: { in: userIds },
        },
      });
    }

    await prisma.$disconnect();
  }
});
