import prisma from "../../config/database.js";
import { ACTIVITY_TYPES } from "../activities/activity.constants.js";
import { createActivityInTransaction } from "../activities/activity.service.js";


const resourceInclude = {
  submittedBy: {
    select: {
      id: true,
      name: true,
    },
  },
  subject: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  topic: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
};

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function createResource(userId, data) {
  const subject = await prisma.subject.findFirst({
    where: {
      id: data.subjectId,
      isActive: true,
    },
    select: { id: true },
  });

  if (!subject) {
    throw createError("Subject not found or inactive", 404);
  }

  const topic = await prisma.topic.findFirst({
    where: {
      id: data.topicId,
      subjectId: data.subjectId,
      isActive: true,
    },
    select: { id: true },
  });

  if (!topic) {
    throw createError(
      "Topic not found, inactive, or does not belong to this subject",
      400
    );
  }

  return prisma.$transaction(async (tx) => {
    const resource = await tx.resource.create({
      data: {
        title: data.title,
        description: data.description,
        url: data.url,
        type: data.type,
        subjectId: data.subjectId,
        topicId: data.topicId,
        submittedById: userId,
      },
      include: resourceInclude,
    });

    await createActivityInTransaction(tx, {
      actorId: userId,
      type: ACTIVITY_TYPES.RESOURCE_SUBMITTED,
      message: "You submitted a learning resource",
      metadata: {
        resourceId: resource.id,
        resourceTitle: resource.title,
        subjectId: resource.subjectId,
        topicId: resource.topicId,
      },
    });

    return resource;
  });
}

export async function getApprovedResources(filters) {
  const { page, limit, ...whereFilters } = filters;

  const where = {
    status: "APPROVED",
    ...whereFilters,
  };

  const [resources, total] = await prisma.$transaction([
    prisma.resource.findMany({
      where,
      include: resourceInclude,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.resource.count({ where }),
  ]);

  return {
    resources,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getApprovedResourceById(id) {
  return prisma.resource.findFirst({
    where: {
      id,
      status: "APPROVED",
    },
    include: resourceInclude,
  });
}

export async function getMyResources(userId) {
  return prisma.resource.findMany({
    where: {
      submittedById: userId,
    },
    include: {
      ...resourceInclude,
      reviewedBy: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getPendingResources() {
  return prisma.resource.findMany({
    where: {
      status: "PENDING",
    },
    include: resourceInclude,
    orderBy: { createdAt: "asc" },
  });
}
export async function reviewResource(id, moderatorId, data) {
  return prisma.$transaction(async (tx) => {
    const result = await tx.resource.updateMany({
      where: {
        id,
        status: "PENDING",
      },
      data: {
        status: data.status,
        reviewNote: data.reviewNote ?? null,
        reviewedById: moderatorId,
        reviewedAt: new Date(),
      },
    });

    if (result.count === 0) {
      const existingResource = await tx.resource.findUnique({
        where: { id },
        select: { id: true },
      });

      if (!existingResource) {
        throw createError("Resource not found", 404);
      }

      throw createError("Resource has already been reviewed", 409);
    }

    const resource = await tx.resource.findUnique({
      where: { id },
      include: {
        ...resourceInclude,
        reviewedBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const activityType =
      data.status === "APPROVED"
        ? ACTIVITY_TYPES.RESOURCE_APPROVED
        : ACTIVITY_TYPES.RESOURCE_REJECTED;

    await createActivityInTransaction(tx, {
      actorId: moderatorId,
      type: activityType,
      message:
        data.status === "APPROVED"
          ? "You approved a learning resource"
          : "You rejected a learning resource",
      metadata: {
        resourceId: resource.id,
        resourceTitle: resource.title,
        submittedById: resource.submittedById,
        status: resource.status,
      },
    });

    return resource;
  });
}