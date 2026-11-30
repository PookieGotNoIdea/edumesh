import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import request from "supertest";
import bcrypt from "bcryptjs";

import app from "../../src/app.js";
import prisma from "../../src/config/database.js";
import { env } from "../../src/config/env.js";

test("Subject and Topic management lifecycle", async () => {
  const id = randomUUID();
  const studentEmail = `student.${id}@example.com`;
  const moderatorEmail = `moderator.${id}@example.com`;
  const password = "EduMeshTest#2026";

  const subjectName = `Test Subject ${id}`;
  const subjectSlug = `test-subject-${id}`;

  const studentAgent = request.agent(app);
  const moderatorAgent = request.agent(app);

  let subjectId;

  try {
    // 1. Create a moderator directly for test setup
    await prisma.user.create({
      data: {
        name: "Test Moderator",
        email: moderatorEmail,
        passwordHash: await bcrypt.hash(password, 12),
        role: "MODERATOR",
      },
    });

    // 2. Register a normal student
    const registration = await studentAgent
      .post("/api/auth/register")
      .set("Origin", env.FRONTEND_URL)
      .send({
        name: "Test Student",
        email: studentEmail,
        password,
      });

    assert.equal(registration.status, 201);
    assert.equal(registration.body.user.role, "STUDENT");

    // 3. Login as moderator
    const moderatorLogin = await moderatorAgent
      .post("/api/auth/login")
      .set("Origin", env.FRONTEND_URL)
      .send({ email: moderatorEmail, password });

    assert.equal(moderatorLogin.status, 200);
    assert.equal(moderatorLogin.body.user.role, "MODERATOR");

    // 4. Public subject listing
    const initialList = await request(app).get("/api/subjects");
    assert.equal(initialList.status, 200);

    // 5. Student cannot create a subject
    const forbiddenSubject = await studentAgent
      .post("/api/subjects")
      .set("Origin", env.FRONTEND_URL)
      .send({
        name: subjectName,
        slug: subjectSlug,
      });

    assert.equal(forbiddenSubject.status, 403);

    // 6. Moderator creates a subject
    const creation = await moderatorAgent
      .post("/api/subjects")
      .set("Origin", env.FRONTEND_URL)
      .send({
        name: subjectName,
        slug: subjectSlug,
        description: "Integration test subject",
      });

    assert.equal(creation.status, 201);
    subjectId = creation.body.subject.id;

    // 7. Reject duplicate subject
    const duplicateSubject = await moderatorAgent
      .post("/api/subjects")
      .set("Origin", env.FRONTEND_URL)
      .send({
        name: subjectName,
        slug: `another-${subjectSlug}`,
      });

    assert.equal(duplicateSubject.status, 409);

    // 8. Fetch subject details
    const details = await request(app)
      .get(`/api/subjects/${subjectId}`);

    assert.equal(details.status, 200);
    assert.equal(details.body.subject.name, subjectName);

    // 9. Reject unknown subject
    const missingSubject = await request(app)
      .get("/api/subjects/nonexistent-subject");

    assert.equal(missingSubject.status, 404);

    // 10. Student cannot create a topic
    const forbiddenTopic = await studentAgent
      .post(`/api/subjects/${subjectId}/topics`)
      .set("Origin", env.FRONTEND_URL)
      .send({
        name: "Test Topic",
        slug: "test-topic",
      });

    assert.equal(forbiddenTopic.status, 403);

    // 11. Moderator creates two topics
    const firstTopic = await moderatorAgent
      .post(`/api/subjects/${subjectId}/topics`)
      .set("Origin", env.FRONTEND_URL)
      .send({
        name: "Topic One",
        slug: "topic-one",
        sortOrder: 2,
      });

    assert.equal(firstTopic.status, 201);

    const secondTopic = await moderatorAgent
      .post(`/api/subjects/${subjectId}/topics`)
      .set("Origin", env.FRONTEND_URL)
      .send({
        name: "Topic Two",
        slug: "topic-two",
        sortOrder: 1,
      });

    assert.equal(secondTopic.status, 201);

    // 12. Reject duplicate topic
    const duplicateTopic = await moderatorAgent
      .post(`/api/subjects/${subjectId}/topics`)
      .set("Origin", env.FRONTEND_URL)
      .send({
        name: "Topic One",
        slug: "different-topic",
      });

    assert.equal(duplicateTopic.status, 409);

    // 13. Verify topics are ordered correctly
    const subjectWithTopics = await request(app)
      .get(`/api/subjects/${subjectId}`);

    assert.equal(subjectWithTopics.status, 200);
    assert.deepEqual(
      subjectWithTopics.body.subject.topics.map(
        (topic) => topic.sortOrder
      ),
      [1, 2]
    );

    // 14. Update a topic
    const topicUpdate = await moderatorAgent
      .patch(`/api/topics/${firstTopic.body.topic.id}`)
      .set("Origin", env.FRONTEND_URL)
      .send({ name: "Updated Topic One" });

    assert.equal(topicUpdate.status, 200);
    assert.equal(topicUpdate.body.topic.name, "Updated Topic One");

    // 15. Student cannot update a topic
    const forbiddenUpdate = await studentAgent
      .patch(`/api/topics/${firstTopic.body.topic.id}`)
      .set("Origin", env.FRONTEND_URL)
      .send({ name: "Unauthorized Update" });

    assert.equal(forbiddenUpdate.status, 403);

    // 16. Delete the subject and verify cascade deletion
    const subjectDeletion = await moderatorAgent
      .delete(`/api/subjects/${subjectId}`)
      .set("Origin", env.FRONTEND_URL);

    assert.equal(subjectDeletion.status, 200);

    const remainingTopics = await prisma.topic.findMany({
      where: { subjectId },
    });

    assert.equal(remainingTopics.length, 0);

    console.log("All Subject and Topic assertions passed.");
  } finally {
    if (subjectId) {
      await prisma.subject.deleteMany({
        where: { id: subjectId },
      });
    }

    await prisma.user.deleteMany({
      where: {
        email: { in: [studentEmail, moderatorEmail] },
      },
    });

    await prisma.$disconnect();
  }
});
