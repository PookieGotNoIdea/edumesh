import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import request from "supertest";
import bcrypt from "bcryptjs";

import app from "../../src/app.js";
import prisma from "../../src/config/database.js";
import { env } from "../../src/config/env.js";

test("Review submission, editing and moderation lifecycle", async () => {
  const id = randomUUID();
  const password = "EduMeshTest#2026";

  const ownerEmail = `owner.${id}@example.com`;
  const reviewerEmail = `reviewer.${id}@example.com`;
  const secondReviewerEmail = `second.${id}@example.com`;
  const moderatorEmail = `moderator.${id}@example.com`;

  const ownerAgent = request.agent(app);
  const reviewerAgent = request.agent(app);
  const secondReviewerAgent = request.agent(app);
  const moderatorAgent = request.agent(app);

  let subjectId;
  let moderatorId;

  try {
    // 1. Create an isolated subject and topic
    const subject = await prisma.subject.create({
      data: {
        name: `Review Subject ${id}`,
        slug: `review-subject-${id}`,
        topics: {
          create: {
            name: "Review Topic",
            slug: "review-topic",
          },
        },
      },
      include: { topics: true },
    });

    subjectId = subject.id;
    const topicId = subject.topics[0].id;

    // 2. Create moderator account
    const moderator = await prisma.user.create({
      data: {
        name: "Test Moderator",
        email: moderatorEmail,
        passwordHash: await bcrypt.hash(password, 12),
        role: "MODERATOR",
      },
    });

    moderatorId = moderator.id;

    // 3. Register three students
    for (const [agent, email, name] of [
      [ownerAgent, ownerEmail, "Resource Owner"],
      [reviewerAgent, reviewerEmail, "First Reviewer"],
      [secondReviewerAgent, secondReviewerEmail, "Second Reviewer"],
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

    // 5. Create an approved resource owned by the first student
    const owner = await prisma.user.findUnique({
      where: { email: ownerEmail },
      select: { id: true },
    });

    const resource = await prisma.resource.create({
      data: {
        title: "Review Integration Test Resource",
        description: "Resource for review integration tests",
        url: "https://example.com/review-test",
        type: "DOCUMENT",
        status: "APPROVED",
        submittedById: owner.id,
        subjectId,
        topicId,
      },
    });

    const resourceId = resource.id;

    // 6. Unauthenticated users cannot submit reviews
    const unauthenticatedSubmission = await request(app)
      .post(`/api/reviews/resource/${resourceId}`)
      .set("Origin", env.FRONTEND_URL)
      .send({ rating: 5 });

    assert.equal(unauthenticatedSubmission.status, 401);

    // 7. Invalid rating is rejected
    const invalidRating = await reviewerAgent
      .post(`/api/reviews/resource/${resourceId}`)
      .set("Origin", env.FRONTEND_URL)
      .send({ rating: 6 });

    assert.equal(invalidRating.status, 400);

    // 8. Resource owners cannot review their own resources
    const ownResourceReview = await ownerAgent
      .post(`/api/reviews/resource/${resourceId}`)
      .set("Origin", env.FRONTEND_URL)
      .send({ rating: 5 });

    assert.equal(ownResourceReview.status, 403);

    // 9. Student submits a review
    const submission = await reviewerAgent
      .post(`/api/reviews/resource/${resourceId}`)
      .set("Origin", env.FRONTEND_URL)
      .send({
        rating: 5,
        comment: "Very useful learning resource",
      });

    assert.equal(submission.status, 201);
    assert.equal(submission.body.review.rating, 5);
    assert.equal(submission.body.review.status, "PENDING");

    const reviewId = submission.body.review.id;

    // 10. Pending reviews remain hidden publicly
    const publicBeforeApproval = await request(app)
      .get(`/api/reviews/resource/${resourceId}`);

    assert.equal(publicBeforeApproval.status, 200);
    assert.equal(publicBeforeApproval.body.ratingSummary.count, 0);
    assert.equal(publicBeforeApproval.body.reviews.length, 0);

    // 11. A student cannot submit a duplicate review
    const duplicateReview = await reviewerAgent
      .post(`/api/reviews/resource/${resourceId}`)
      .set("Origin", env.FRONTEND_URL)
      .send({ rating: 4 });

    assert.equal(duplicateReview.status, 409);

    // 12. Students cannot access the moderation queue
    const forbiddenQueue = await reviewerAgent
      .get("/api/reviews/moderation/pending");

    assert.equal(forbiddenQueue.status, 403);

    // 13. Second student submits another review
    const secondSubmission = await secondReviewerAgent
      .post(`/api/reviews/resource/${resourceId}`)
      .set("Origin", env.FRONTEND_URL)
      .send({
        rating: 3,
        comment: "Needs more examples",
      });

    assert.equal(secondSubmission.status, 201);

    const secondReviewId = secondSubmission.body.review.id;

    // 14. Moderator can see pending reviews
    const pendingQueue = await moderatorAgent
      .get("/api/reviews/moderation/pending");

    assert.equal(pendingQueue.status, 200);
    assert.ok(
      pendingQueue.body.reviews.some(
        (review) => review.id === reviewId
      )
    );

    // 15. Rejection without a reason is invalid
    const invalidRejection = await moderatorAgent
      .patch(`/api/reviews/${secondReviewId}/moderate`)
      .set("Origin", env.FRONTEND_URL)
      .send({ status: "REJECTED" });

    assert.equal(invalidRejection.status, 400);

    // 16. Moderator rejects the second review with a reason
    const rejection = await moderatorAgent
      .patch(`/api/reviews/${secondReviewId}/moderate`)
      .set("Origin", env.FRONTEND_URL)
      .send({
        status: "REJECTED",
        moderationNote: "The review needs more specific feedback",
      });

    assert.equal(rejection.status, 200);
    assert.equal(rejection.body.review.status, "REJECTED");

    // 17. Rejected reviews remain hidden publicly
    const afterRejection = await request(app)
      .get(`/api/reviews/resource/${resourceId}`);

    assert.equal(afterRejection.status, 200);
    assert.equal(afterRejection.body.reviews.length, 0);

    // 18. A user cannot edit another user's review
    const forbiddenEdit = await secondReviewerAgent
      .patch(`/api/reviews/${reviewId}`)
      .set("Origin", env.FRONTEND_URL)
      .send({ rating: 2 });

    assert.equal(forbiddenEdit.status, 403);

    // 19. A moderator cannot moderate their own review
    const moderatorReview = await prisma.review.create({
      data: {
        rating: 4,
        comment: "Moderator's own test review",
        userId: moderatorId,
        resourceId,
      },
    });

    const selfModeration = await moderatorAgent
      .patch(`/api/reviews/${moderatorReview.id}/moderate`)
      .set("Origin", env.FRONTEND_URL)
      .send({ status: "APPROVED" });

    assert.equal(selfModeration.status, 403);

    // 20. Moderator approves the first review
    const approval = await moderatorAgent
      .patch(`/api/reviews/${reviewId}/moderate`)
      .set("Origin", env.FRONTEND_URL)
      .send({
        status: "APPROVED",
        moderationNote: "Review verified",
      });

    assert.equal(approval.status, 200);
    assert.equal(approval.body.review.status, "APPROVED");

    // 21. Approved review appears publicly and contributes to average
    const publicAfterApproval = await request(app)
      .get(`/api/reviews/resource/${resourceId}`);

    assert.equal(publicAfterApproval.status, 200);
    assert.equal(publicAfterApproval.body.reviews.length, 1);
    assert.equal(publicAfterApproval.body.ratingSummary.count, 1);
    assert.equal(publicAfterApproval.body.ratingSummary.average, 5);

    // 22. Student can view their own reviews
    const myReviews = await reviewerAgent.get("/api/reviews/mine");

    assert.equal(myReviews.status, 200);
    assert.ok(
      myReviews.body.reviews.some(
        (review) => review.id === reviewId
      )
    );

    // 23. Editing an approved review sends it back to moderation
    const edit = await reviewerAgent
      .patch(`/api/reviews/${reviewId}`)
      .set("Origin", env.FRONTEND_URL)
      .send({
        rating: 4,
        comment: "Updated after further study",
      });

    assert.equal(edit.status, 200);
    assert.equal(edit.body.review.rating, 4);
    assert.equal(edit.body.review.status, "PENDING");
    assert.equal(edit.body.review.moderatedAt, null);

    // 24. Edited pending review is hidden until approved again
    const publicAfterEdit = await request(app)
      .get(`/api/reviews/resource/${resourceId}`);

    assert.equal(publicAfterEdit.body.ratingSummary.count, 0);

    // 25. Moderator approves the updated review
    const reapproval = await moderatorAgent
      .patch(`/api/reviews/${reviewId}/moderate`)
      .set("Origin", env.FRONTEND_URL)
      .send({
        status: "APPROVED",
        moderationNote: "Updated review verified",
      });

    assert.equal(reapproval.status, 200);
    assert.equal(reapproval.body.review.status, "APPROVED");

    const finalPublicReviews = await request(app)
      .get(`/api/reviews/resource/${resourceId}`);

    assert.equal(finalPublicReviews.status, 200);
    assert.equal(finalPublicReviews.body.ratingSummary.count, 1);
    assert.equal(finalPublicReviews.body.ratingSummary.average, 4);

    console.log("All Review lifecycle assertions passed.");
  } finally {
    // Subject deletion cascades to topics, resources and their reviews
    if (subjectId) {
      await prisma.subject.deleteMany({
        where: { id: subjectId },
      });
    }

    await prisma.user.deleteMany({
      where: {
        email: {
          in: [
            ownerEmail,
            reviewerEmail,
            secondReviewerEmail,
            moderatorEmail,
          ],
        },
      },
    });

    await prisma.$disconnect();
  }
});
