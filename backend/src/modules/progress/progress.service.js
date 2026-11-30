import prisma from "../../config/database.js";

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function calculatePercentage(completed, total) {
  if (total === 0) return 0;
  return Number(((completed / total) * 100).toFixed(2));
}

export async function getLearningProgress(userId) {
  const [subjects, progressRecords] = await prisma.$transaction([
    prisma.subject.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        slug: true,
        topics: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            slug: true,
            sortOrder: true,
          },
          orderBy: { sortOrder: "asc" },
        },
      },
      orderBy: { name: "asc" },
    }),
    prisma.topicProgress.findMany({
      where: { userId },
      select: {
        topicId: true,
        status: true,
        updatedAt: true,
      },
    }),
  ]);

  const progressByTopic = new Map(
    progressRecords.map((record) => [record.topicId, record])
  );

  const result = subjects.map((subject) => {
    let completedTopics = 0;
    let inProgressTopics = 0;

    const topics = subject.topics.map((topic) => {
      const record = progressByTopic.get(topic.id);
      const status = record?.status ?? "NOT_STARTED";

      if (status === "COMPLETED") completedTopics++;
      if (status === "IN_PROGRESS") inProgressTopics++;

      return {
        ...topic,
        status,
        updatedAt: record?.updatedAt ?? null,
      };
    });

    const totalTopics = topics.length;
    const notStartedTopics =
      totalTopics - completedTopics - inProgressTopics;

    return {
      id: subject.id,
      name: subject.name,
      slug: subject.slug,
      totalTopics,
      completedTopics,
      inProgressTopics,
      notStartedTopics,
      completionPercentage: calculatePercentage(
        completedTopics,
        totalTopics
      ),
      topics,
    };
  });

  const overall = result.reduce(
    (totals, subject) => ({
      totalTopics: totals.totalTopics + subject.totalTopics,
      completedTopics: totals.completedTopics + subject.completedTopics,
      inProgressTopics:
        totals.inProgressTopics + subject.inProgressTopics,
      notStartedTopics:
        totals.notStartedTopics + subject.notStartedTopics,
    }),
    {
      totalTopics: 0,
      completedTopics: 0,
      inProgressTopics: 0,
      notStartedTopics: 0,
    }
  );

  return {
    overall: {
      ...overall,
      completionPercentage: calculatePercentage(
        overall.completedTopics,
        overall.totalTopics
      ),
    },
    subjects: result,
  };
}

export async function updateTopicProgress(userId, topicId, status) {
  const topic = await prisma.topic.findFirst({
    where: {
      id: topicId,
      isActive: true,
      subject: { isActive: true },
    },
    select: { id: true },
  });

  if (!topic) {
    throw createError("Active topic not found", 404);
  }

  return prisma.topicProgress.upsert({
    where: {
      userId_topicId: {
        userId,
        topicId,
      },
    },
    create: {
      userId,
      topicId,
      status,
    },
    update: {
      status,
    },
    select: {
      id: true,
      userId: true,
      topicId: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function resetTopicProgress(userId, topicId) {
  const topic = await prisma.topic.findFirst({
    where: {
      id: topicId,
      isActive: true,
      subject: { isActive: true },
    },
    select: { id: true },
  });

  if (!topic) {
    throw createError("Active topic not found", 404);
  }

  await prisma.topicProgress.deleteMany({
    where: {
      userId,
      topicId,
    },
  });

  return {
    topicId,
    status: "NOT_STARTED",
  };
}
