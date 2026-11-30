import bcrypt from "bcryptjs";
import prisma from "../../config/database.js";
import { ACTIVITY_TYPES } from "../activities/activity.constants.js";
import { createActivityInTransaction } from "../activities/activity.service.js";

const publicUserFields = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
};

export async function registerUser({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    return await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
        },
        select: publicUserFields,
      });

      await createActivityInTransaction(tx, {
        actorId: user.id,
        type: ACTIVITY_TYPES.USER_REGISTERED,
        message: "You created your EduMesh account",
        metadata: {
          userId: user.id,
        },
      });

      return user;
    });
  } catch (error) {
    if (error.code === "P2002") {
      const conflict = new Error(
        "An account with this email already exists"
      );
      conflict.statusCode = 409;
      throw conflict;
    }

    throw error;
  }
}
export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      ...publicUserFields,
      passwordHash: true,
    },
  });

  if (!user) return null;

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) return null;

  const { passwordHash, ...safeUser } = user;
  return safeUser;
}
