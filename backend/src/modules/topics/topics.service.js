import prisma from "../../config/database.js";

const topicSelection = {
  id: true,
  subjectId: true,
  name: true,
  slug: true,
  description: true,
  sortOrder: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

export async function createTopic(subjectId, data) {
  const subject = await prisma.subject.findFirst({
    where: { id: subjectId, isActive: true },
    select: { id: true },
  });

  if (!subject) {
    const error = new Error("Subject not found");
    error.statusCode = 404;
    throw error;
  }

  return prisma.topic.create({
    data: {
      ...data,
      subjectId,
    },
    select: topicSelection,
  });
}

export async function updateTopic(id, data) {
  return prisma.topic.update({
    where: { id },
    data,
    select: topicSelection,
  });
}

export async function deleteTopic(id) {
  return prisma.topic.delete({
    where: { id },
    select: { id: true },
  });
}
