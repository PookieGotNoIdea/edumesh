import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import request from "supertest";
import bcrypt from "bcryptjs";

import app from "../../src/app.js";
import prisma from "../../src/config/database.js";
import { env } from "../../src/config/env.js";

test("Learning progress tracking lifecycle", async () => {
  const id = randomUUID();
  const password = "EduMeshTest#2026";

  const studentEmail = `progress.${id}@example.com`;
  const secondStudentEmail = `progress-second.${id}@example.com`;
  const moderatorEmail = `progress-mod.${id}@example.com`;

  const studentAgent = request.agent(app);
  const secondStudentAgent = request.agent(app);
  const moderatorAgent = request.agent(app);

  let subjectId;

  try {
    // 1. Create an isolated subject with three topics
    const subject = await prisma.subject.create({
      data: {
        name: `Progress Subject ${id}`,
        slug: `progress-subject-${id}`,
        topics: {
          create: [
            {
              name: "Progress Topic One",
              slug: "progress-topic-one",
              sortOrder: 1,
            },
            {
              name: "Progress Topic Two",
              slug: "progress-topic-two",
              sortOrder: 2,
            },
            {
              name: "Progress Topic Three",
              slug: "progress-topic-three",
              sortOrder: 3,
            },
          ],
        },
      },
      include: {
        topics: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    subjectId = subject.id;

    const [topicOne, topicTwo, topicThree] = subject.topics;

    // 2. Create a moderator account
    await prisma.user.create({
      data: {
        name: "Progress Test Moderator",
        email: moderatorEmail,
        passwordHash: await bcrypt.hash(password, 12),
        role: "MODERATOR",
      },
    });

    // 3. Register two students
    for (const [agent, email, name] of [
      [studentAgent, studentEmail, "Progress Student"],
      [secondStudentAgent, secondStudentEmail, "Second Progress Student"],
    ]) {
      const registration = await agent
        .post("/api/auth/register")
        .set("Origin", env.FRONTEND_URL)
        .send({ name, email, password });

      assert.equal(registration.status, 201);
    }

    // 4. Login moderator
    const moderatorLogin = await moderatorAgent
      .post("/api/auth/login")
      .set("Origin", env.FRONTEND_URL)
      .send({
        email: moderatorEmail,
        password,
      });

    assert.equal(moderatorLogin.status, 200);

    // 5. Unauthenticated users cannot access progress
    const unauthenticated = await request(app).get("/api/progress");

    assert.equal(unauthenticated.status, 401);

    // 6. Moderators cannot access student progress endpoints
    const forbiddenAccess = await moderatorAgent.get("/api/progress");

    assert.equal(forbiddenAccess.status, 403);

    // 7. New student starts with all topics NOT_STARTED
    const initialProgress = await studentAgent.get("/api/progress");

    assert.equal(initialProgress.status, 200);

    const initialSubject = initialProgress.body.subjects.find(
      (item) => item.id === subjectId
    );

    assert.ok(initialSubject);
    assert.equal(initialSubject.totalTopics, 3);
    assert.equal(initialSubject.completedTopics, 0);
    assert.equal(initialSubject.inProgressTopics, 0);
    assert.equal(initialSubject.notStartedTopics, 3);
    assert.equal(initialSubject.completionPercentage, 0);

    assert.equal(initialProgress.body.overall.completedTopics, 0);
    assert.equal(initialProgress.body.overall.inProgressTopics, 0);
    assert.equal(
      initialProgress.body.overall.notStartedTopics,
      initialProgress.body.overall.totalTopics
    );

    // 8. Update topic one to IN_PROGRESS
    const firstUpdate = await studentAgent
      .put(`/api/progress/topics/${topicOne.id}`)
      .set("Origin", env.FRONTEND_URL)
      .send({ status: "IN_PROGRESS" });

    assert.equal(firstUpdate.status, 200);
    assert.equal(firstUpdate.body.progress.status, "IN_PROGRESS");

    // 9. Update the same topic to COMPLETED
    const completion = await studentAgent
      .put(`/api/progress/topics/${topicOne.id}`)
      .set("Origin", env.FRONTEND_URL)
      .send({ status: "COMPLETED" });

    assert.equal(completion.status, 200);
    assert.equal(completion.body.progress.status, "COMPLETED");

    // 10. Updating an existing topic must not create duplicates
    const student = await prisma.user.findUnique({
      where: { email: studentEmail },
      select: { id: true },
    });

    const firstTopicRecords = await prisma.topicProgress.count({
      where: {
        userId: student.id,
        topicId: topicOne.id,
      },
    });

    assert.equal(firstTopicRecords, 1);

    // 11. Complete topic two
    const secondCompletion = await studentAgent
      .put(`/api/progress/topics/${topicTwo.id}`)
      .set("Origin", env.FRONTEND_URL)
      .send({ status: "COMPLETED" });

    assert.equal(secondCompletion.status, 200);

    // 12. Reject invalid progress status
    const invalidStatus = await studentAgent
      .put(`/api/progress/topics/${topicThree.id}`)
      .set("Origin", env.FRONTEND_URL)
      .send({ status: "NOT_STARTED" });

    assert.equal(invalidStatus.status, 400);

    // 13. Verify subject-wise and overall calculations
    const updatedProgress = await studentAgent.get("/api/progress");

    assert.equal(updatedProgress.status, 200);

    const updatedSubject = updatedProgress.body.subjects.find(
      (item) => item.id === subjectId
    );

    assert.equal(updatedSubject.totalTopics, 3);
    assert.equal(updatedSubject.completedTopics, 2);
    assert.equal(updatedSubject.inProgressTopics, 0);
    assert.equal(updatedSubject.notStartedTopics, 1);
    assert.equal(updatedSubject.completionPercentage, 66.67);

    assert.equal(updatedProgress.body.overall.completedTopics, 2);
    assert.equal(
      updatedProgress.body.overall.notStartedTopics,
      updatedProgress.body.overall.totalTopics - 2
    );

    assert.equal(
      updatedProgress.body.overall.completionPercentage,
      Number(
        (
          (2 / updatedProgress.body.overall.totalTopics) *
          100
        ).toFixed(2)
      )
    );

    // 14. Second student must have independent progress
    const secondStudentProgress = await secondStudentAgent.get(
      "/api/progress"
    );

    assert.equal(secondStudentProgress.status, 200);

    const secondSubject = secondStudentProgress.body.subjects.find(
      (item) => item.id === subjectId
    );

    assert.equal(secondSubject.completedTopics, 0);
    assert.equal(secondSubject.inProgressTopics, 0);
    assert.equal(secondSubject.notStartedTopics, 3);

    // 15. Reset topic one to NOT_STARTED
    const reset = await studentAgent
      .delete(`/api/progress/topics/${topicOne.id}`)
      .set("Origin", env.FRONTEND_URL);

    assert.equal(reset.status, 200);
    assert.equal(reset.body.progress.status, "NOT_STARTED");

    // 16. Verify updated calculations after reset
    const afterReset = await studentAgent.get("/api/progress");

    const resetSubject = afterReset.body.subjects.find(
      (item) => item.id === subjectId
    );

    assert.equal(resetSubject.completedTopics, 1);
    assert.equal(resetSubject.notStartedTopics, 2);
    assert.equal(resetSubject.completionPercentage, 33.33);

    // 17. Resetting an already-not-started topic is safe
    const repeatedReset = await studentAgent
      .delete(`/api/progress/topics/${topicOne.id}`)
      .set("Origin", env.FRONTEND_URL);

    assert.equal(repeatedReset.status, 200);
    assert.equal(repeatedReset.body.progress.status, "NOT_STARTED");

    // 18. Inactive topics cannot receive progress
    await prisma.topic.update({
      where: { id: topicThree.id },
      data: { isActive: false },
    });

    const inactiveTopicUpdate = await studentAgent
      .put(`/api/progress/topics/${topicThree.id}`)
      .set("Origin", env.FRONTEND_URL)
      .send({ status: "COMPLETED" });

    assert.equal(inactiveTopicUpdate.status, 404);

    // 19. Nonexistent topics cannot receive progress
    const missingTopicUpdate = await studentAgent
      .put("/api/progress/topics/nonexistent-topic")
      .set("Origin", env.FRONTEND_URL)
      .send({ status: "COMPLETED" });

    assert.equal(missingTopicUpdate.status, 404);

    console.log("All Learning Progress lifecycle assertions passed.");
  } finally {
    // Subject deletion cascades to its topics and progress records
    if (subjectId) {
      await prisma.subject.deleteMany({
        where: { id: subjectId },
      });
    }

    await prisma.user.deleteMany({
      where: {
        email: {
          in: [
            studentEmail,
            secondStudentEmail,
            moderatorEmail,
          ],
        },
      },
    });

    await prisma.$disconnect();
  }
});
