
import prisma from "../../config/database.js";
import { getLearningProgress } from "../progress/progress.service.js";
import {
  getUserActivities,
  getRecentActivities,
} from "../activities/activity.service.js";

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function getStatusCounts(groups) {
  const counts = {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  };

  for (const group of groups) {
    const count = group._count._all;

    counts.total += count;
    counts[group.status.toLowerCase()] = count;
  }

  return counts;
}

export async function getStudentDashboard(userId) {
  const [
    user,
    learningProgress,
    resourceGroups,
    reviewGroups,
    activityResult,
  ] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
      },
    }),

    getLearningProgress(userId),

    prisma.resource.groupBy({
      by: ["status"],
      where: {
        submittedById: userId,
      },
      _count: {
        _all: true,
      },
    }),

    prisma.review.groupBy({
      by: ["status"],
      where: {
        userId,
      },
      _count: {
        _all: true,
      },
    }),

    getUserActivities(userId, {
      page: 1,
      limit: 5,
    }),
  ]);

  if (!user) {
    throw createError("User not found", 404);
  }

  return {
    profile: user,

    learningOverview: learningProgress.overall,

    resourceOverview: getStatusCounts(resourceGroups),

    reviewOverview: getStatusCounts(reviewGroups),

    recentActivities: activityResult.activities,
  };
}



export async function getModeratorDashboard() {
  const [
    totalStudents,
    totalSubjects,
    totalTopics,
    resourceGroups,
    reviewGroups,
    recentPendingResources,
    recentPendingReviews,
    activityResult,
  ] = await Promise.all([
    prisma.user.count({
      where: { role: "STUDENT" },
    }),

    prisma.subject.count({
      where: { isActive: true },
    }),

    prisma.topic.count({
      where: { isActive: true },
    }),

    prisma.resource.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),

    prisma.review.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),

    prisma.resource.findMany({
      where: { status: "PENDING" },
      orderBy: [
        { createdAt: "desc" },
        { id: "desc" },
      ],
      take: 5,
      select: {
        id: true,
        title: true,
        description: true,
        url: true,
        type: true,
        createdAt: true,
        submittedById: true,
        subjectId: true,
        topicId: true,
      },
    }),

    prisma.review.findMany({
      where: { status: "PENDING" },
      orderBy: [
        { createdAt: "desc" },
        { id: "desc" },
      ],
      take: 5,
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        userId: true,
        resourceId: true,
      },
    }),

    getRecentActivities({
      page: 1,
      limit: 10,
    }),
  ]);

  return {
    platformOverview: {
      totalStudents,
      totalSubjects,
      totalTopics,
    },

    resourceOverview: getStatusCounts(resourceGroups),

    reviewOverview: getStatusCounts(reviewGroups),

    recentPendingResources,
    recentPendingReviews,

    recentActivities: activityResult.activities,
  };
}
