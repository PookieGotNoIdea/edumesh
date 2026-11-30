
import prisma from "../../config/database.js";
import { ACTIVITY_TYPES } from "./activity.constants.js";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

function validateActivityType(type) {
  const validTypes = Object.values(ACTIVITY_TYPES);

  if (!validTypes.includes(type)) {
    const error = new Error("Invalid activity type");
    error.statusCode = 400;
    throw error;
  }
}

function normalizePagination(page = 1, limit = DEFAULT_LIMIT) {
  const parsedPage = Number(page);
  const parsedLimit = Number(limit);

  if (
    !Number.isInteger(parsedPage) ||
    parsedPage < 1 ||
    !Number.isInteger(parsedLimit) ||
    parsedLimit < 1 ||
    parsedLimit > MAX_LIMIT
  ) {
    const error = new Error(
      `Page must be positive and limit must be between 1 and ${MAX_LIMIT}`
    );
    error.statusCode = 400;
    throw error;
  }

  return {
    page: parsedPage,
    limit: parsedLimit,
  };
}

export async function createActivity(data, db = prisma) {
  validateActivityType(data.type);

  if (typeof data.message !== "string" ||
  !data.message.trim() ||
  data.message.trim().length > 255) {
    const error = new Error("Activity message is required");
    error.statusCode = 400;
    throw error;
  }

  return db.activity.create({
    data: {
      actorId: data.actorId ?? null,
      type: data.type,
      message: data.message.trim(),
      metadata: data.metadata ?? undefined,
    },
  });
}

export async function createActivityInTransaction(tx, data) {
  return createActivity(data, tx);
}

export async function getUserActivities(userId, filters = {}) {
  const { page, limit } = normalizePagination(
    filters.page,
    filters.limit
  );

  const where = {
    actorId: userId,
  };

  const [activities, total] = await prisma.$transaction([
    prisma.activity.findMany({
      where,
      orderBy: [
  { createdAt: "desc" },
  { id: "desc" },
],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.activity.count({ where }),
  ]);

  return {
    activities,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getRecentActivities(filters = {}) {
  const { page, limit } = normalizePagination(
    filters.page,
    filters.limit
  );

  const [activities, total] = await prisma.$transaction([
    prisma.activity.findMany({
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
      },
     orderBy: [
  { createdAt: "desc" },
  { id: "desc" },
],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.activity.count(),
  ]);

  return {
    activities,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
