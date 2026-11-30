import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import request from "supertest";
import bcrypt from "bcryptjs";

import app from "../../src/app.js";
import prisma from "../../src/config/database.js";
import { env } from "../../src/config/env.js";

test("Resource submission and moderation lifecycle", async () => {
  const id = randomUUID();
  const password = "EduMeshTest#2026";

  const studentEmail = `student.${id}@example.com`;
  const moderatorEmail = `moderator.${id}@example.com`;

  const studentAgent = request.agent(app);
  const moderatorAgent = request.agent(app);

  let subjectId;
  let topicId;

  try {
    // Create a test subject and topic
    const subject = await prisma.subject.create({
      data: {
        name: `Resource Subject ${id}`,
        slug: `resource-subject-${id}`,
        topics: {
          create: {
            name: "Resource Topic",
            slug: "resource-topic",
          },
        },
      },
      include: { topics: true },
    });

    subjectId = subject.id;
    topicId = subject.topics[0].id;

    // Create moderator account
    await prisma.user.create({
      data: {
        name: "Test Moderator",
        email: moderatorEmail,
        passwordHash: await bcrypt.hash(password, 12),
        role: "MODERATOR",
      },
    });

    // Register student
    const registration = await studentAgent
      .post("/api/auth/register")
      .set("Origin", env.FRONTEND_URL)
      .send({
        name: "Test Student",
        email: studentEmail,
        password,
      });

    assert.equal(registration.status, 201);

    // Login moderator
    const moderatorLogin = await moderatorAgent
      .post("/api/auth/login")
      .set("Origin", env.FRONTEND_URL)
      .send({
        email: moderatorEmail,
        password,
      });

    assert.equal(moderatorLogin.status, 200);

    // Student submits a resource
    const submission = await studentAgent
      .post("/api/resources")
      .set("Origin", env.FRONTEND_URL)
      .send({
        title: "Test Learning Document",
        description: "Integration test resource",
        url: "https://example.com/document",
        type: "DOCUMENT",
        subjectId,
        topicId,
      });

    assert.equal(submission.status, 201);
    assert.equal(submission.body.resource.status, "PENDING");
    assert.equal(
      submission.body.resource.submittedBy.id,
      registration.body.user.id
    );

    const resourceId = submission.body.resource.id;

    // Students cannot assign their own approval status
    const escalation = await studentAgent
      .post("/api/resources")
      .set("Origin", env.FRONTEND_URL)
      .send({
        title: "Unauthorized Approval",
        url: "https://example.com/unauthorized",
        type: "DOCUMENT",
        subjectId,
        topicId,
        status: "APPROVED",
      });

    assert.equal(escalation.status, 400);

    // Students can view their own submissions
    const myResources = await studentAgent.get("/api/resources/mine");

    assert.equal(myResources.status, 200);
    assert.ok(
      myResources.body.resources.some(
        (resource) => resource.id === resourceId
      )
    );

    // Students cannot access moderation queue
    const forbiddenQueue = await studentAgent
      .get("/api/resources/moderation/pending");

    assert.equal(forbiddenQueue.status, 403);

    // Pending resource is invisible publicly
    const publicListBefore = await request(app).get("/api/resources");

    assert.equal(publicListBefore.status, 200);
    assert.equal(
      publicListBefore.body.resources.some(
        (resource) => resource.id === resourceId
      ),
      false
    );

    const publicDetailsBefore = await request(app)
      .get(`/api/resources/${resourceId}`);

    assert.equal(publicDetailsBefore.status, 404);

    // Moderator can see pending submissions
    const pendingQueue = await moderatorAgent
      .get("/api/resources/moderation/pending");

    assert.equal(pendingQueue.status, 200);
    assert.ok(
      pendingQueue.body.resources.some(
        (resource) => resource.id === resourceId
      )
    );

    // Students cannot review resources
    const forbiddenReview = await studentAgent
      .patch(`/api/resources/${resourceId}/review`)
      .set("Origin", env.FRONTEND_URL)
      .send({ status: "APPROVED" });

    assert.equal(forbiddenReview.status, 403);

    // Rejection without a reason is invalid
    const invalidRejection = await moderatorAgent
      .patch(`/api/resources/${resourceId}/review`)
      .set("Origin", env.FRONTEND_URL)
      .send({ status: "REJECTED" });

    assert.equal(invalidRejection.status, 400);

    // Moderator approves the resource
    const approval = await moderatorAgent
      .patch(`/api/resources/${resourceId}/review`)
      .set("Origin", env.FRONTEND_URL)
      .send({
        status: "APPROVED",
        reviewNote: "Resource verified",
      });

    assert.equal(approval.status, 200);
    assert.equal(approval.body.resource.status, "APPROVED");
    assert.equal(
      approval.body.resource.reviewedBy.id,
      moderatorLogin.body.user.id
    );

    // Approved resource becomes publicly visible
    const publicDetailsAfter = await request(app)
      .get(`/api/resources/${resourceId}`);

    assert.equal(publicDetailsAfter.status, 200);
    assert.equal(publicDetailsAfter.body.resource.status, "APPROVED");

    // Already-reviewed resources cannot be reviewed again
    const repeatedReview = await moderatorAgent
      .patch(`/api/resources/${resourceId}/review`)
      .set("Origin", env.FRONTEND_URL)
      .send({ status: "REJECTED", reviewNote: "Second review" });

    assert.equal(repeatedReview.status, 409);

    // Submit another resource to test rejection
    const secondSubmission = await studentAgent
      .post("/api/resources")
      .set("Origin", env.FRONTEND_URL)
      .send({
        title: "Resource for Rejection",
        url: "https://example.com/rejected",
        type: "ARTICLE",
        subjectId,
        topicId,
      });

    assert.equal(secondSubmission.status, 201);

    const rejectedResourceId = secondSubmission.body.resource.id;

    // Reject with a reason
    const rejection = await moderatorAgent
      .patch(`/api/resources/${rejectedResourceId}/review`)
      .set("Origin", env.FRONTEND_URL)
      .send({
        status: "REJECTED",
        reviewNote: "The resource does not meet quality standards",
      });

    assert.equal(rejection.status, 200);
    assert.equal(rejection.body.resource.status, "REJECTED");

    // Rejected resource remains hidden publicly
    const rejectedDetails = await request(app)
      .get(`/api/resources/${rejectedResourceId}`);

    assert.equal(rejectedDetails.status, 404);

    console.log("All Resource lifecycle assertions passed.");
  } finally {
    // Deleting the subject cascades to its topics and resources
    if (subjectId) {
      await prisma.subject.deleteMany({
        where: { id: subjectId },
      });
    }

    await prisma.user.deleteMany({
      where: {
        email: {
          in: [studentEmail, moderatorEmail],
        },
      },
    });

    await prisma.$disconnect();
  }
});
