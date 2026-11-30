import prisma from "../../config/database.js";

const subjectSelection = {
  id: true,
  name: true,
  slug: true,
  description: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

export async function getAllSubjects() {
  return prisma.subject.findMany({
    where: { isActive: true },
    select: {
      ...subjectSelection,
      _count: { select: { topics: true } },
    },
    orderBy: { name: "asc" },
  });
}

export async function getSubjectById(id) {
  return prisma.subject.findFirst({
    where: { id, isActive: true },
    select: {
      ...subjectSelection,
      topics: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          sortOrder: true,
        },
      },
    },
  });
}

export async function createSubject(data) {
  return prisma.subject.create({
    data,
    select: subjectSelection,
  });
}

export async function updateSubject(id, data) {
  return prisma.subject.update({
    where: { id },
    data,
    select: subjectSelection,
  });
}

export async function deleteSubject(id) {
  return prisma.subject.delete({
    where: { id },
    select: { id: true },
  });
}
