import app from "./app.js";
import { env } from "./config/env.js";
import prisma from "./config/database.js";

const server = app.listen(env.PORT, async () => {
  try {
    await prisma.$connect();
    console.log(`EduMesh API running on http://localhost:${env.PORT}`);
    console.log("PostgreSQL connection established");
  } catch (error) {
    console.error("Database connection failed:", error);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(1);
    });
  }
});

const shutdown = async () => {
  console.log("Shutting down EduMesh API...");
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
