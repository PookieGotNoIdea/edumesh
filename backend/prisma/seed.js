
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const name = process.env.MODERATOR_NAME;
  const email = process.env.MODERATOR_EMAIL?.trim().toLowerCase();
  const password = process.env.MODERATOR_PASSWORD;

  if (!name || !email || !password) {
    throw new Error(
      "MODERATOR_NAME, MODERATOR_EMAIL and MODERATOR_PASSWORD must be configured."
    );
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("Moderator password must not exceed 72 bytes.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const moderator = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      passwordHash,
      role: "MODERATOR",
    },
    create: {
      name,
      email,
      passwordHash,
      role: "MODERATOR",
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  console.log("Moderator account provisioned successfully:");
  console.log(moderator);
}

main()
  .catch((error) => {
    console.error("Moderator provisioning failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
