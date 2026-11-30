
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import prisma from "../../src/config/database.js";
import { ACTIVITY_TYPES } from "../../src/modules/activities/activity.constants.js";
import {
  createActivity,
  createActivityInTransaction,
  getUserActivities,
  getRecentActivities,
} from "../../src/modules/activities/activity.service.js";

test("Activity creation, retrieval and transaction lifecycle", async () => {
  const id = randomUUID();

  const firstEmail = `activity-one.${id}@example.com`;
  const secondEmail = `activity-two.${id}@example.com`;

  let firstUserId;
  let secondUserId;

  try {
    // 1. Create isolated test users
    const firstUser = await prisma.user.create({
      data: {
        name: "Activity Test Student One",
        email: firstEmail,
        passwordHash: "test-password-hash",
      },
    });

    firstUserId = firstUser.id;

    const secondUser = await prisma.user.create({
      data: {
        name: "Activity Test Student Two",
        email: secondEmail,
        passwordHash: "test-password-hash",
      },
    });

    secondUserId = secondUser.id;

    // 2. Create activities for the first student
    const resourceActivity = await createActivity({
      actorId: firstUserId,
      type: ACTIVITY_TYPES.RESOURCE_SUBMITTED,
      message: "Resource submitted successfully",
      metadata: {
        resourceId: `resource-${id}`,
      },
    });

    assert.equal(
      resourceActivity.type,
      "RESOURCE_SUBMITTED"
    );

    assert.equal(resourceActivity.actorId, firstUserId);

    const completionActivity = await createActivity({
      actorId: firstUserId,
      type: ACTIVITY_TYPES.TOPIC_COMPLETED,
      message: "Topic completed successfully",
      metadata: {
        topicId: `topic-${id}`,
      },
    });

    assert.equal(
      completionActivity.type,
      "TOPIC_COMPLETED"
    );

    // 3. Create an activity for the second student
    await createActivity({
      actorId: secondUserId,
      type: ACTIVITY_TYPES.REVIEW_SUBMITTED,
      message: "Review submitted successfully",
      metadata: {
        reviewId: `review-${id}`,
      },
    });

    // 4. Verify user-specific activity isolation
    const firstUserActivities = await getUserActivities(
      firstUserId
    );

    assert.equal(firstUserActivities.activities.length, 2);
    assert.equal(firstUserActivities.pagination.total, 2);

    assert.ok(
      firstUserActivities.activities.every(
        (activity) => activity.actorId === firstUserId
      )
    );

    const secondUserActivities = await getUserActivities(
      secondUserId
    );

    assert.equal(secondUserActivities.activities.length, 1);
    assert.equal(secondUserActivities.pagination.total, 1);

    // 5. Verify pagination
    const firstPage = await getUserActivities(firstUserId, {
      page: 1,
      limit: 1,
    });

    const secondPage = await getUserActivities(firstUserId, {
      page: 2,
      limit: 1,
    });

    assert.equal(firstPage.activities.length, 1);
    assert.equal(secondPage.activities.length, 1);
    assert.equal(firstPage.pagination.totalPages, 2);

    assert.notEqual(
      firstPage.activities[0].id,
      secondPage.activities[0].id
    );

    // 6. Verify platform-wide activity retrieval
    const recentActivities = await getRecentActivities({
      page: 1,
      limit: 50,
    });

    const retrievedIds = recentActivities.activities.map(
      (activity) => activity.id
    );

    assert.ok(retrievedIds.includes(resourceActivity.id));
    assert.ok(retrievedIds.includes(completionActivity.id));

    const retrievedResource = recentActivities.activities.find(
      (activity) => activity.id === resourceActivity.id
    );

    assert.equal(retrievedResource.actor.id, firstUserId);
    assert.equal(retrievedResource.actor.role, "STUDENT");

    // 7. Verify transaction rollback
    await assert.rejects(
      prisma.$transaction(async (tx) => {
        await createActivityInTransaction(tx, {
          actorId: firstUserId,
          type: ACTIVITY_TYPES.RESOURCE_APPROVED,
          message: `Rollback test ${id}`,
        });

        throw new Error("Force transaction rollback");
      }),
      /Force transaction rollback/
    );

    const rolledBackActivity = await prisma.activity.findFirst({
      where: {
        actorId: firstUserId,
        message: `Rollback test ${id}`,
      },
    });

    assert.equal(rolledBackActivity, null);

    // 8. Verify invalid activity type
    await assert.rejects(
      createActivity({
        actorId: firstUserId,
        type: "INVALID_ACTIVITY",
        message: "Invalid activity",
      }),
      (error) => error.statusCode === 400
    );

    // 9. Verify invalid pagination
    await assert.rejects(
      getUserActivities(firstUserId, { page: 0 }),
      (error) => error.statusCode === 400
    );

    await assert.rejects(
      getUserActivities(firstUserId, { limit: 51 }),
      (error) => error.statusCode === 400
    );

    console.log("All Activity Service assertions passed.");
  } finally {
    // 10. Clean up isolated test records
    const userIds = [firstUserId, secondUserId].filter(Boolean);

    if (userIds.length > 0) {
      await prisma.activity.deleteMany({
        where: {
          actorId: { in: userIds },
        },
      });
    }

    await prisma.user.deleteMany({
      where: {
        email: {
          in: [firstEmail, secondEmail],
        },
      },
    });

    await prisma.$disconnect();
  }
});
