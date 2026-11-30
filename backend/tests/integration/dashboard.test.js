
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import request from "supertest";

import app from "../../src/app.js";
import prisma from "../../src/config/database.js";
import { env } from "../../src/config/env.js";

test("Dashboard API access, authorization and data", async () => {
  const id = randomUUID();
  const password = "EduMeshTest#2026";

  const studentEmail = `dashboard-student.${id}@example.com`;
  const moderatorEmail = `dashboard-mod.${id}@example.com`;

  const studentAgent = request.agent(app);
  const moderatorAgent = request.agent(app);

  let studentId;
  let moderatorId;
  let subjectId;

  try {
    // 1. Register student
    const registration = await studentAgent
      .post("/api/auth/register")
      .set("Origin", env.FRONTEND_URL)
      .send({
        name: "Dashboard Test Student",
        email: studentEmail,
        password,
      });

    assert.equal(registration.status, 201);

    const student = await prisma.user.findUnique({
      where: { email: studentEmail },
    });

    studentId = student.id;

    // 2. Create moderator
    const passwordHash = await bcrypt.hash(password, 12);

    const moderator = await prisma.user.create({
      data: {
        name: "Dashboard Test Moderator",
        email: moderatorEmail,
        passwordHash,
        role: "MODERATOR",
      },
    });

    moderatorId = moderator.id;

    // 3. Log in moderator
    const moderatorLogin = await moderatorAgent
      .post("/api/auth/login")
      .set("Origin", env.FRONTEND_URL)
      .send({
        email: moderatorEmail,
        password,
      });

    assert.equal(moderatorLogin.status, 200);

    // 4. Create subject and topic
    const subject = await prisma.subject.create({
      data: {
        name: `Dashboard Subject ${id}`,
        slug: `dashboard-subject-${id}`,
        description: "Dashboard integration test subject",
        topics: {
          create: {
            name: "Dashboard Test Topic",
            slug: `dashboard-topic-${id}`,
            sortOrder: 1,
          },
        },
        select: undefined,
      },
    });

    subjectId = subject.id;

    const topic = await prisma.topic.findFirst({
      where: { subjectId },
    });

    // 5. Mark topic as completed
    await prisma.topicProgress.create({
      data: {
        userId: studentId,
        topicId: topic.id,
        status: "COMPLETED",
      },
    });

    // 6. Reject unauthenticated student dashboard access
    const unauthenticatedStudent = await request(app)
      .get("/api/dashboard/student");

    assert.equal(unauthenticatedStudent.status, 401);

    // 7. Reject unauthenticated moderator dashboard access
    const unauthenticatedModerator = await request(app)
      .get("/api/dashboard/moderator");

    assert.equal(unauthenticatedModerator.status, 401);

    // 8. Student retrieves their dashboard
    const studentDashboard = await studentAgent
      .get("/api/dashboard/student");

    assert.equal(studentDashboard.status, 200);
    assert.equal(studentDashboard.body.success, true);

    const studentData = studentDashboard.body.data;

    assert.equal(studentData.profile.id, studentId);
    assert.equal(studentData.profile.email, studentEmail);

    assert.ok(studentData.learningOverview.totalTopics >= 1);
    assert.ok(studentData.learningOverview.completedTopics >= 1);
    assert.ok(studentData.learningOverview.completionPercentage >= 0);

    assert.deepEqual(studentData.resourceOverview, {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
    });

    assert.deepEqual(studentData.reviewOverview, {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
    });

    assert.ok(Array.isArray(studentData.recentActivities));

    // 9. Student cannot access moderator dashboard
    const studentModeratorDashboard = await studentAgent
      .get("/api/dashboard/moderator");

    assert.equal(studentModeratorDashboard.status, 403);

    // 10. Moderator cannot access student dashboard
    const moderatorStudentDashboard = await moderatorAgent
      .get("/api/dashboard/student");

    assert.equal(moderatorStudentDashboard.status, 403);

    // 11. Moderator retrieves platform dashboard
    const moderatorDashboard = await moderatorAgent
      .get("/api/dashboard/moderator");

    assert.equal(moderatorDashboard.status, 200);
    assert.equal(moderatorDashboard.body.success, true);

    const moderatorData = moderatorDashboard.body.data;

    assert.ok(moderatorData.platformOverview.totalStudents >= 1);
    assert.ok(moderatorData.platformOverview.totalSubjects >= 1);
    assert.ok(moderatorData.platformOverview.totalTopics >= 1);

    assert.ok(Array.isArray(moderatorData.recentPendingResources));
    assert.ok(Array.isArray(moderatorData.recentPendingReviews));
    assert.ok(Array.isArray(moderatorData.recentActivities));

    assert.ok(moderatorData.recentPendingResources.length <= 5);
    assert.ok(moderatorData.recentPendingReviews.length <= 5);
    assert.ok(moderatorData.recentActivities.length <= 10);

    console.log("All Dashboard API assertions passed.");
  } finally {
    // Clean up test data
    if (subjectId) {
      await prisma.subject.deleteMany({
        where: { id: subjectId },
      });
    }

    const userIds = [studentId, moderatorId].filter(Boolean);

    if (userIds.length > 0) {
      await prisma.user.deleteMany({
        where: { id: { in: userIds } },
      });
    }

    await prisma.$disconnect();
  }
});
