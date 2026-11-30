import prisma from "../../config/database.js";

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

  return prisma.resource.create({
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
  const result = await prisma.resource.updateMany({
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
    const existingResource = await prisma.resource.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingResource) {
      throw createError("Resource not found", 404);
    }

    throw createError("Resource has already been reviewed", 409);
  }

  return prisma.resource.findUnique({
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
}
