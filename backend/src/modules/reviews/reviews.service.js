import prisma from "../../config/database.js";
import { ACTIVITY_TYPES } from "../activities/activity.constants.js";
import { createActivityInTransaction } from "../activities/activity.service.js";

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

const reviewInclude = {
  user: {
    select: {
      id: true,
      name: true,
    },
  },
};

export async function createReview(userId, resourceId, data) {
  const resource = await prisma.resource.findFirst({
    where: {
      id: resourceId,
      status: "APPROVED",
    },
    select: {
      id: true,
      submittedById: true,
    },
  });

  if (!resource) {
    throw createError("Approved resource not found", 404);
  }

  if (resource.submittedById === userId) {
    throw createError("You cannot review your own resource", 403);
  }

  return prisma.$transaction(async (tx) => {
    const review = await tx.review.create({
      data: {
        rating: data.rating,
        comment: data.comment ?? null,
        userId,
        resourceId,
      },
      include: reviewInclude,
    });

    await createActivityInTransaction(tx, {
      actorId: userId,
      type: ACTIVITY_TYPES.REVIEW_SUBMITTED,
      message: "You submitted a review",
      metadata: {
        reviewId: review.id,
        resourceId,
        rating: review.rating,
      },
    });

    return review;
  });
}

export async function getResourceReviews(resourceId, filters) {
  const resource = await prisma.resource.findFirst({
    where: {
      id: resourceId,
      status: "APPROVED",
    },
    select: { id: true },
  });

  if (!resource) {
    throw createError("Approved resource not found", 404);
  }

  const where = {
    resourceId,
    status: "APPROVED",
  };

  const { page, limit } = filters;

  const [reviews, total, aggregate] = await prisma.$transaction([
    prisma.review.findMany({
      where,
      include: reviewInclude,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.review.count({ where }),
    prisma.review.aggregate({
      where,
      _avg: { rating: true },
      _count: { _all: true },
    }),
  ]);

  return {
    reviews,
    ratingSummary: {
      average: aggregate._avg.rating
        ? Number(aggregate._avg.rating.toFixed(2))
        : null,
      count: aggregate._count._all,
    },
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getMyReviews(userId) {
  return prisma.review.findMany({
    where: { userId },
    include: {
      resource: {
        select: {
          id: true,
          title: true,
          status: true,
        },
      },
      moderatedBy: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function updateReview(reviewId, userId, data) {
  return prisma.$transaction(async (tx) => {
    const existingReview = await tx.review.findUnique({
      where: { id: reviewId },
      select: {
        id: true,
        userId: true,
      },
    });

    if (!existingReview) {
      throw createError("Review not found", 404);
    }

    if (existingReview.userId !== userId) {
      throw createError("You can only edit your own reviews", 403);
    }

    const review = await tx.review.update({
      where: { id: reviewId },
      data: {
        ...data,
        status: "PENDING",
        moderatedById: null,
        moderationNote: null,
        moderatedAt: null,
      },
      include: reviewInclude,
    });

    await createActivityInTransaction(tx, {
      actorId: userId,
      type: ACTIVITY_TYPES.REVIEW_UPDATED,
      message: "You updated your review",
      metadata: {
        reviewId: review.id,
        resourceId: review.resourceId,
        rating: review.rating,
      },
    });

    return review;
  });
}

export async function getPendingReviews() {
  return prisma.review.findMany({
    where: { status: "PENDING" },
    include: {
      ...reviewInclude,
      resource: {
        select: {
          id: true,
          title: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function moderateReview(reviewId, moderatorId, data) {
  return prisma.$transaction(async (tx) => {
    const existingReview = await tx.review.findUnique({
      where: { id: reviewId },
      select: {
        id: true,
        userId: true,
        status: true,
      },
    });

    if (!existingReview) {
      throw createError("Review not found", 404);
    }

    if (existingReview.userId === moderatorId) {
      throw createError("You cannot moderate your own review", 403);
    }

    if (existingReview.status !== "PENDING") {
      throw createError("Review has already been moderated", 409);
    }

    const result = await tx.review.updateMany({
      where: {
        id: reviewId,
        status: "PENDING",
      },
      data: {
        status: data.status,
        moderationNote: data.moderationNote ?? null,
        moderatedById: moderatorId,
        moderatedAt: new Date(),
      },
    });

    if (result.count === 0) {
      throw createError("Review has already been moderated", 409);
    }

    const review = await tx.review.findUnique({
      where: { id: reviewId },
      include: {
        ...reviewInclude,
        resource: {
          select: {
            id: true,
            title: true,
          },
        },
        moderatedBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const activityType =
      data.status === "APPROVED"
        ? ACTIVITY_TYPES.REVIEW_APPROVED
        : ACTIVITY_TYPES.REVIEW_REJECTED;

    await createActivityInTransaction(tx, {
      actorId: moderatorId,
      type: activityType,
      message:
        data.status === "APPROVED"
          ? "You approved a review"
          : "You rejected a review",
      metadata: {
        reviewId: review.id,
        resourceId: review.resourceId,
        submittedById: review.userId,
        status: review.status,
      },
    });

    return review;
  });
}