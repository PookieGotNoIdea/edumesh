import bcrypt from "bcryptjs";
import prisma from "../../config/database.js";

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
    return await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
      },
      select: publicUserFields,
    });
  } catch (error) {
    if (error.code === "P2002") {
      const conflict = new Error("An account with this email already exists");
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
