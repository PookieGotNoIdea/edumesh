import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

import {
  getStudentDashboardHandler,
  getModeratorDashboardHandler,
} from "./dashboard.controller.js";

const router = Router();

router.get(
  "/student",
  authenticate,
  authorizeRoles("STUDENT"),
  getStudentDashboardHandler
);

router.get(
  "/moderator",
  authenticate,
  authorizeRoles("MODERATOR"),
  getModeratorDashboardHandler
);

export default router;