
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import { env } from "./config/env.js";
import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import usersRoutes from "./modules/users/users.routes.js";
import subjectsRoutes from "./modules/subjects/subjects.routes.js";
import topicsRoutes from "./modules/topics/topics.routes.js";
import resourcesRoutes from "./modules/resources/resources.routes.js";
import reviewsRoutes from "./modules/reviews/reviews.routes.js";
import progressRoutes from "./modules/progress/progress.routes.js";
import activitiesRoutes from "./modules/activities/activity.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";


const app = express();

// Security and request middleware
app.use(helmet());

app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true,
}));

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use(morgan("dev"));

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/subjects", subjectsRoutes);
app.use("/api", topicsRoutes);
app.use("/api/resources", resourcesRoutes);
app.use("/api/reviews", reviewsRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/activities", activitiesRoutes);
app.use("/api/dashboard", dashboardRoutes);


// 404 handler — must come AFTER all routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global error handler — must remain LAST

app.use((error, req, res, next) => {
  console.error(error);

  // Duplicate unique field
  if (error.code === "P2002") {
    return res.status(409).json({
      success: false,
      message: "A record with this value already exists",
    });
  }

  // Record not found
  if (error.code === "P2025") {
    return res.status(404).json({
      success: false,
      message: "Record not found",
    });
  }

  // Foreign key constraint
  if (error.code === "P2003") {
    return res.status(400).json({
      success: false,
      message: "Invalid related record",
    });
  }

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode
      ? error.message
      : "Internal server error",
  });
});
export default app;